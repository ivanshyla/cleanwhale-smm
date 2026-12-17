import { client } from './cleanwhale_social.mjs';
const api = client();
console.log('Connected:', (await api.accounts()).length);
const post = await api.draft('Weekend menu for review');
console.log(post.id, post.status);
