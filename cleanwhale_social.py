"""CleanWhale SMM+ 1.0.0 • Python 3.9+"""
import os
import json
from urllib.request import build_opener, HTTPRedirectHandler, Request

class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

class Client:
    def __init__(self, token=None):
        self._token = token if token is not None else os.environ.get('CLEANWHALE_POST_API_KEY', '')
        if not self._token.strip():
            raise ValueError('Missing CLEANWHALE_POST_API_KEY')

    def _request(self, path, body=None):
        data = json.dumps(body).encode() if body else None
        req = Request('https://smm.cleanwhale.pl/api/' + path, data=data, headers={
            'Authorization': 'Bearer ' + self._token, 'Content-Type': 'application/json'})
        with build_opener(_NoRedirect).open(req, timeout=15) as response:
            return json.load(response)

    def accounts(self):
        return self._request('social-accounts')['accounts']

    def drafts(self):
        return self._request('posts?status=draft')['posts']

    def media(self):
        return self._request('media')['assets']

    def draft(self, text):
        if not isinstance(text, str) or not text.strip():
            raise ValueError('Caption required')
        return self._request('posts', {'masterText': text, 'publishNow': False})['post']
