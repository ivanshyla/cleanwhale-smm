from cleanwhale_social import Client
api = Client()
print('Connected:', len(api.accounts()))
post = api.draft('Weekend menu for review')
print(post['id'], post['status'])
