import http.server
import json
import os
import socketserver
import threading
import time
import urllib.parse

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
DATA_FILE = os.path.join(DATA_DIR, 'submissions.json')
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads', 'shorts')
TCD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads', 'tcd')
ADMIN_PASS = '192848@joy'
LOCK = threading.Lock()


def load_data():
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(DATA_FILE):
        return {'bookings': [], 'messages': [], 'shorts': [], 'tcd_posts': [], 'tcd_reports': []}
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return {
            'bookings': data.get('bookings', []),
            'messages': data.get('messages', []),
            'shorts': data.get('shorts', []),
            'tcd_posts': data.get('tcd_posts', []),
            'tcd_reports': data.get('tcd_reports', []),
            'tcd_comments': data.get('tcd_comments', []),
        }
    except Exception:
        return {'bookings': [], 'messages': [], 'shorts': [], 'tcd_posts': [], 'tcd_reports': [], 'tcd_comments': []}


def save_data(data):
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


class AppHandler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        clean_path = urllib.parse.urlsplit(path).path
        p = super().translate_path(clean_path)
        root = os.path.dirname(os.path.abspath(__file__))
        if not os.path.exists(p):
            slug = clean_path.strip('/')
            if not os.path.splitext(p)[1] and os.path.exists(p + '.html'):
                return p + '.html'
            base_slug = slug[:-5] if slug.endswith('.html') else slug
            page_candidate = os.path.join(root, 'pages', f'{base_slug}.html')
            if os.path.exists(page_candidate):
                return page_candidate
            if base_slug.startswith('destination-'):
                dest_candidate = os.path.join(root, 'pages', 'destinations', f"{base_slug[len('destination-'):]}.html")
                if os.path.exists(dest_candidate):
                    return dest_candidate
            if base_slug.startswith('destinations/'):
                dest_candidate = os.path.join(root, 'pages', f'{base_slug}.html')
                if os.path.exists(dest_candidate):
                    return dest_candidate
        return p

    def send_json(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        length = int(self.headers.get('Content-Length', 0))
        if length <= 0 or length > 80 * 1024 * 1024:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode('utf-8'))

    def check_auth(self):
        return self.headers.get('X-Admin-Pass', '') == ADMIN_PASS

    def do_GET(self):
        parsed = urllib.parse.urlsplit(self.path)
        if parsed.path == '/api/shorts':
            with LOCK:
                data = load_data()
            return self.send_json(200, {'ok': True, 'shorts': data.get('shorts', [])})
        if parsed.path == '/api/tcd/posts':
            with LOCK:
                data = load_data()
            cmts_by_code = {}
            for c in data.get('tcd_comments', []):
                cmts_by_code.setdefault(c.get('department_code', ''), []).append(c)
            approved = [
                {
                    'department_code': p['department_code'],
                    'display_name': p.get('display_name', ''),
                    'excuse': p.get('excuse', ''),
                    'custom_excuse': p.get('custom_excuse', ''),
                    'funny_caption': p.get('funny_caption', ''),
                    'template': p.get('template', ''),
                    'poster_url': p.get('poster_url', ''),
                    'created_at': p.get('created_at', ''),
                    'comments': cmts_by_code.get(p['department_code'], []),
                }
                for p in data.get('tcd_posts', [])
                if p.get('status') == 'approved'
            ]
            return self.send_json(200, {'ok': True, 'posts': approved})
        if parsed.path == '/api/tcd/comments':
            with LOCK:
                data = load_data()
            qs = urllib.parse.parse_qs(parsed.query)
            code = (qs.get('department_code', [''])[0]).strip()
            cmts = [c for c in data.get('tcd_comments', []) if not code or c.get('department_code') == code]
            return self.send_json(200, {'ok': True, 'comments': cmts})
        if parsed.path == '/api/admin/data':
            if not self.check_auth():
                return self.send_json(401, {'ok': False, 'error': 'Invalid password'})
            with LOCK:
                data = load_data()
            return self.send_json(200, {'ok': True, **data})
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlsplit(self.path)
        try:
            body = self.read_json()
        except Exception:
            return self.send_json(400, {'ok': False, 'error': 'Invalid JSON'})

        if parsed.path == '/api/bookings':
            with LOCK:
                data = load_data()
                entry = {
                    'id': f'BK-{int(time.time() * 1000)}',
                    'createdAt': time.strftime('%Y-%m-%d %H:%M:%S'),
                    'status': 'Pending',
                    'fullName': str(body.get('fullName', '')).strip(),
                    'email': str(body.get('email', '')).strip(),
                    'phone': str(body.get('phone', '')).strip(),
                    'travelDate': str(body.get('travelDate', '')).strip(),
                    'travellers': int(body.get('travellers', 1) or 1),
                    'destination': str(body.get('destination', '')).strip(),
                    'destinationLabel': str(body.get('destinationLabel', '')).strip(),
                    'tourType': str(body.get('tourType', 'group')).strip(),
                    'addons': body.get('addons', []),
                    'packageName': str(body.get('packageName', '')).strip(),
                    'estimatedTotal': str(body.get('estimatedTotal', '')).strip(),
                    'notes': str(body.get('notes', '')).strip(),
                }
                data['bookings'].insert(0, entry)
                save_data(data)
            return self.send_json(201, {'ok': True, 'booking': entry})

        if parsed.path == '/api/messages':
            with LOCK:
                data = load_data()
                entry = {
                    'id': f'MSG-{int(time.time() * 1000)}',
                    'createdAt': time.strftime('%Y-%m-%d %H:%M:%S'),
                    'status': 'Unread',
                    'name': str(body.get('name', '')).strip(),
                    'email': str(body.get('email', '')).strip(),
                    'subject': str(body.get('subject', '')).strip(),
                    'message': str(body.get('message', '')).strip(),
                }
                data['messages'].insert(0, entry)
                save_data(data)
            return self.send_json(201, {'ok': True, 'message': entry})

        if parsed.path == '/api/admin/login':
            if body.get('password') == ADMIN_PASS:
                return self.send_json(200, {'ok': True})
            return self.send_json(401, {'ok': False, 'error': 'Invalid password'})

        if parsed.path == '/api/admin/shorts':
            if not self.check_auth():
                return self.send_json(401, {'ok': False, 'error': 'Unauthorized'})
            import base64, re
            title = str(body.get('title', '')).strip()
            location = str(body.get('location', '')).strip()
            youtube_url = str(body.get('youtubeUrl', '')).strip()
            file_name = str(body.get('fileName', '')).strip()
            file_b64 = str(body.get('fileData', '')).strip()
            video_url = ''
            kind = 'youtube'
            if file_b64 and file_name:
                os.makedirs(UPLOAD_DIR, exist_ok=True)
                ext = os.path.splitext(file_name)[1].lower()
                if ext not in ('.mp4', '.webm', '.mov', '.m4v'):
                    ext = '.mp4'
                safe_name = f"short_{int(time.time() * 1000)}{ext}"
                if ',' in file_b64:
                    file_b64 = file_b64.split(',', 1)[1]
                with open(os.path.join(UPLOAD_DIR, safe_name), 'wb') as vf:
                    vf.write(base64.b64decode(file_b64))
                video_url = f'uploads/shorts/{safe_name}'
                kind = 'video'
            elif youtube_url:
                video_url = youtube_url
                kind = 'youtube'
            else:
                return self.send_json(400, {'ok': False, 'error': 'Provide a YouTube Shorts URL or video file'})

            with LOCK:
                data = load_data()
                entry = {
                    'id': f'SH-{int(time.time() * 1000)}',
                    'createdAt': time.strftime('%Y-%m-%d %H:%M:%S'),
                    'title': title,
                    'location': location,
                    'kind': kind,
                    'url': video_url,
                }
                data.setdefault('shorts', []).insert(0, entry)
                save_data(data)
            return self.send_json(201, {'ok': True, 'short': entry})

        if parsed.path == '/api/admin/update':
            if not self.check_auth():
                return self.send_json(401, {'ok': False, 'error': 'Unauthorized'})
            kind = body.get('kind')  # 'bookings', 'messages', or 'shorts'
            item_id = body.get('id')
            action = body.get('action')  # 'status' or 'delete'
            if kind not in ('bookings', 'messages', 'shorts'):
                return self.send_json(400, {'ok': False, 'error': 'Invalid kind'})
            with LOCK:
                data = load_data()
                if action == 'delete':
                    data[kind] = [x for x in data[kind] if x.get('id') != item_id]
                elif action == 'status':
                    new_status = str(body.get('status', '')).strip()
                    for x in data[kind]:
                        if x.get('id') == item_id:
                            x['status'] = new_status
                save_data(data)
            return self.send_json(200, {'ok': True})

        if parsed.path == '/api/tcd/submit':
            import base64
            if not (body.get('consent_given') is True and body.get('subject_permission') is True):
                return self.send_json(400, {'ok': False, 'error': 'Explicit consent and permission required'})
            poster_b64 = str(body.get('posterDataUrl', '')).strip()
            if not (poster_b64.startswith('data:image/png;base64,') or poster_b64.startswith('data:image/webp;base64,') or poster_b64.startswith('data:image/jpeg;base64,')):
                return self.send_json(400, {'ok': False, 'error': 'Valid PNG, WebP or JPEG poster required'})
            ext = '.webp' if 'image/webp' in poster_b64[:30] else ('.jpg' if 'image/jpeg' in poster_b64[:30] else '.png')
            raw_b64 = poster_b64.split(',', 1)[1]
            try:
                img_bytes = base64.b64decode(raw_b64)
            except Exception:
                return self.send_json(400, {'ok': False, 'error': 'Invalid image encoding'})
            if len(img_bytes) > 10 * 1024 * 1024:
                return self.send_json(400, {'ok': False, 'error': 'Poster too large'})
            os.makedirs(TCD_DIR, exist_ok=True)
            with LOCK:
                data = load_data()
                posts = data.setdefault('tcd_posts', [])
                next_num = len(posts) + 1
                dept_code = f'TCD-{next_num:05d}'
                fname = f'{dept_code}{ext}'
                with open(os.path.join(TCD_DIR, fname), 'wb') as pf:
                    pf.write(img_bytes)
                entry = {
                    'id': f'tcd_{int(time.time() * 1000)}',
                    'department_code': dept_code,
                    'display_name': str(body.get('display_name', '')).strip()[:40],
                    'excuse': str(body.get('excuse', '')).strip()[:100],
                    'custom_excuse': str(body.get('custom_excuse', '')).strip()[:100],
                    'funny_caption': str(body.get('funny_caption', '')).strip()[:180],
                    'template': str(body.get('template', 'wanted')).strip()[:30],
                    'poster_url': f'uploads/tcd/{fname}',
                    'consent_given': True,
                    'subject_permission': True,
                    'status': 'approved',
                    'created_at': time.strftime('%Y-%m-%d %H:%M:%S'),
                }
                posts.insert(0, entry)
                save_data(data)
            return self.send_json(201, {'ok': True, 'department_code': dept_code, 'status': 'approved'})

        if parsed.path == '/api/tcd/comments':
            dept_code = str(body.get('department_code', '')).strip()[:20]
            author_name = str(body.get('author_name', '')).strip()[:40] or 'Tour Planner'
            comment_text = str(body.get('comment_text', '')).strip()[:300]
            if not dept_code or not comment_text:
                return self.send_json(400, {'ok': False, 'error': 'Department code and comment text required'})
            with LOCK:
                data = load_data()
                cmt = {
                    'id': f'CMT-{int(time.time() * 1000)}',
                    'department_code': dept_code,
                    'author_name': author_name,
                    'comment_text': comment_text,
                    'created_at': time.strftime('%Y-%m-%d %H:%M'),
                }
                data.setdefault('tcd_comments', []).append(cmt)
                save_data(data)
            return self.send_json(201, {'ok': True, 'comment': cmt})

        if parsed.path == '/api/tcd/report':
            dept_code = str(body.get('department_code', '')).strip()[:20]
            reason = str(body.get('reason', '')).strip()[:80]
            details = str(body.get('details', '')).strip()[:300]
            req_type = str(body.get('type', 'report')).strip()
            if not dept_code or not reason:
                return self.send_json(400, {'ok': False, 'error': 'Department code and reason required'})
            with LOCK:
                data = load_data()
                rep = {
                    'id': f'REP-{int(time.time() * 1000)}',
                    'department_code': dept_code,
                    'type': req_type if req_type in ('report', 'deletion_request') else 'report',
                    'reason': reason,
                    'details': details,
                    'status': 'open',
                    'created_at': time.strftime('%Y-%m-%d %H:%M:%S'),
                }
                data.setdefault('tcd_reports', []).insert(0, rep)
                save_data(data)
            return self.send_json(201, {'ok': True})

        if parsed.path == '/api/admin/tcd':
            if not self.check_auth():
                return self.send_json(401, {'ok': False, 'error': 'Unauthorized'})
            target = body.get('target')  # 'post' or 'report'
            item_id = body.get('id')
            status = str(body.get('status', '')).strip()
            with LOCK:
                data = load_data()
                if target == 'post' and status == 'deleted':
                    code_to_del = next((p.get('department_code') for p in data.get('tcd_posts', []) if p.get('id') == item_id), None)
                    data['tcd_posts'] = [p for p in data.get('tcd_posts', []) if p.get('id') != item_id]
                    if code_to_del:
                        data['tcd_comments'] = [c for c in data.get('tcd_comments', []) if c.get('department_code') != code_to_del]
                elif target == 'post' and status in ('pending', 'approved', 'rejected', 'removed'):
                    for p in data.get('tcd_posts', []):
                        if p.get('id') == item_id:
                            p['status'] = status
                elif target == 'report' and status == 'deleted':
                    data['tcd_reports'] = [r for r in data.get('tcd_reports', []) if r.get('id') != item_id]
                elif target == 'report' and status in ('open', 'resolved', 'dismissed'):
                    for r in data.get('tcd_reports', []):
                        if r.get('id') == item_id:
                            r['status'] = status
                save_data(data)
            return self.send_json(200, {'ok': True})

        return self.send_json(404, {'ok': False, 'error': 'Not found'})


class ReuseTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5500))
    with ReuseTCPServer(('0.0.0.0', port), AppHandler) as httpd:
        print(f'Sundarban Trails server running on http://localhost:{port}', flush=True)
        httpd.serve_forever()
