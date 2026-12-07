import http.server
import json
import os
import socketserver
import threading
import time
import urllib.parse

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
DATA_FILE = os.path.join(DATA_DIR, 'submissions.json')
ADMIN_PASS = '192848@joy'
LOCK = threading.Lock()


def load_data():
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(DATA_FILE):
        return {'bookings': [], 'messages': []}
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return {'bookings': data.get('bookings', []), 'messages': data.get('messages', [])}
    except Exception:
        return {'bookings': [], 'messages': []}


def save_data(data):
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


class AppHandler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        clean_path = urllib.parse.urlsplit(path).path
        p = super().translate_path(clean_path)
        if not os.path.exists(p) and not os.path.splitext(p)[1]:
            if os.path.exists(p + '.html'):
                return p + '.html'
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
        if length <= 0 or length > 1024 * 1024:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode('utf-8'))

    def check_auth(self):
        return self.headers.get('X-Admin-Pass', '') == ADMIN_PASS

    def do_GET(self):
        parsed = urllib.parse.urlsplit(self.path)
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

        if parsed.path == '/api/admin/update':
            if not self.check_auth():
                return self.send_json(401, {'ok': False, 'error': 'Unauthorized'})
            kind = body.get('kind')  # 'bookings' or 'messages'
            item_id = body.get('id')
            action = body.get('action')  # 'status' or 'delete'
            if kind not in ('bookings', 'messages'):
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

        return self.send_json(404, {'ok': False, 'error': 'Not found'})


class ReuseTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


if __name__ == '__main__':
    with ReuseTCPServer(('0.0.0.0', 5500), AppHandler) as httpd:
        print('Sundarban Trails server running on http://localhost:5500', flush=True)
        httpd.serve_forever()
