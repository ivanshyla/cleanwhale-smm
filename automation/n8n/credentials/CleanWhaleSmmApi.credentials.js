'use strict';
class CleanWhaleSmmApi {
  name='cleanWhaleSmmApi';
  displayName='CleanWhale SMM+ API';
  documentationUrl='https://smm.cleanwhale.pl/docs/authentication';
  properties=[{displayName:'Workspace API Key',name:'apiKey',type:'string',typeOptions:{password:true},default:'',required:true}];
  authenticate={type:'generic',properties:{headers:{Authorization:'=Bearer {{$credentials.apiKey}}'}}};
  test={request:{baseURL:'https://smm.cleanwhale.pl',url:'/api/social-accounts',method:'GET'}};
}
module.exports={CleanWhaleSmmApi};
