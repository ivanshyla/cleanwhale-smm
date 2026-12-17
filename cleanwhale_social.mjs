// CleanWhale SMM+ 1.0.0 • server-side Node.js 20+
export function client(token=process.env.CLEANWHALE_POST_API_KEY) {
  if (!token?.trim()) throw new Error('Missing CLEANWHALE_POST_API_KEY');
  async function request(path,body) {
    const response=await fetch('https://smm.cleanwhale.pl/api/'+path,{
      redirect:'error', signal:AbortSignal.timeout(15000),
      method:body?'POST':'GET',
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:body?JSON.stringify(body):undefined
    });
    if(!response.ok) throw new Error('API HTTP '+response.status);
    return response.json();
  }
  return {
    accounts:async()=> (await request('social-accounts')).accounts,
    drafts:async()=> (await request('posts?status=draft')).posts,
    media:async()=> (await request('media')).assets,
    draft:async text=>{
      if(typeof text!=='string'||!text.trim()) throw new Error('Caption required');
      return (await request('posts',{masterText:text,publishNow:false})).post;
    }
  };
}
