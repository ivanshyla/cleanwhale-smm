'use strict';
const { NodeOperationError } = require('n8n-workflow');
const writes = ['draft', 'schedule', 'publish'];
const live = ['schedule','publish'];
const show = operation => ({show:{operation}});
const ids = value => [...new Set(String(value).split(',').map(s=>s.trim()).filter(Boolean))];

class CleanWhaleSmm {
  description = {
    displayName: 'CleanWhale SMM+', name: 'cleanWhaleSmm', group: ['transform'], version: 1,
    description: 'Read workspace data and prepare or deliver social posts',
    defaults: {name:'CleanWhale SMM+'}, inputs:['main'], outputs:['main'],
    credentials:[{name:'cleanWhaleSmmApi', required:true}],
    properties:[
      {displayName:'Operation',name:'operation',type:'options',default:'accounts',noDataExpression:true,
       options:[['List Accounts','accounts'],['List Media','media'],['List Posts','posts'],['Create Draft','draft'],['Schedule Post','schedule'],['Publish Now','publish']]
          .map(([name,value])=>({name,value,action:name}))},
      {displayName:'Drafts Only',name:'draftsOnly',type:'boolean',default:false,displayOptions:show(['posts'])},
      {displayName:'Caption',name:'text',type:'string',default:'',required:true,typeOptions:{rows:4},displayOptions:show(writes)},
      {displayName:'Account IDs',name:'accounts',type:'string',default:'',description:'Comma-separated destination IDs. Required to schedule or publish.',displayOptions:show(writes)},
      {displayName:'Media IDs',name:'media',type:'string',default:'',description:'Comma-separated IDs in this workspace',displayOptions:show(writes)},
      {displayName:'First Comment',name:'comment',type:'string',default:'',displayOptions:show(writes)},
      {displayName:'Publish At',name:'when',type:'dateTime',default:'',required:true,displayOptions:show(['schedule'])},
      {displayName:'Confirm Delivery',name:'confirmed',type:'boolean',default:false,description:'Whether to authorize real delivery for each input item',displayOptions:show(live)}
    ]
  };
  async execute(){
    const items=this.getInputData(), output=[];
    for(let i=0;i<items.length;i++){
      const get=(k,d='')=>this.getNodeParameter(k,i,d);
      const op=get('operation');
      const fail=msg=>{throw new NodeOperationError(this.getNode(),msg,{itemIndex:i})};
      const read={accounts:['social-accounts','accounts'],media:['media','assets'],posts:['posts'+(op==='posts'&&get('draftsOnly',false)?'?status=draft':''),'posts']};
      let options;
      if(Object.hasOwn(read,op)){
        options={method:'GET',url:'https://smm.cleanwhale.pl/api/'+read[op][0]};
      } else {
        if(!writes.includes(op)) fail('Unknown operation');
        const body={masterText:String(get('text')).trim(),accountIds:ids(get('accounts')),mediaIds:ids(get('media')),publishNow:op==='publish'};
        if(!body.masterText) fail('Enter a caption');
        if(get('comment')) body.firstComment=String(get('comment'));
        if(live.includes(op)&&(!body.accountIds.length||get('confirmed',false)!==true)) fail('Select a destination and confirm delivery');
        if(op==='schedule'){
          const when=String(get('when'));
          if(!/(Z|[+-]\d\d:\d\d)$/.test(when)||!(Date.parse(when)>Date.now())) fail('Choose a future time with a UTC offset');
          body.scheduledAt=new Date(when).toISOString();
        }
        options={method:'POST',url:'https://smm.cleanwhale.pl/api/posts',body};
      }
      let result;
      try{
        result=await this.helpers.httpRequestWithAuthentication.call(this,'cleanWhaleSmmApi',{
          ...options,json:true,timeout:30000,disableFollowRedirect:true
        });
      } catch(error){
        const status=Number(error.httpCode||error.statusCode||error.response?.status);
        const message='CleanWhale SMM+ request failed'+(status?' (HTTP '+status+')':'')+'. Check Posts before retrying a write.';
        if(!this.continueOnFail()) fail(message);
        output.push({json:{error:message},pairedItem:{item:i}});
        continue;
      }
      const rows=options.method==='GET'?result[read[op][1]]:[result.post||result];
      if(!Array.isArray(rows)) fail('Unexpected response');
      for(const json of rows) output.push({json,pairedItem:{item:i}});
    }
    return [output];
  }
}
module.exports={CleanWhaleSmm};
