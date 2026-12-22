import {createServer} from 'node:http';
import handler from 'serve-handler';
const port=Number(process.env.PORT??3000),host=process.env.HOST??'127.0.0.1';
createServer((req,res)=>handler(req,res,{public:'out',directoryListing:false,trailingSlash:true,cleanUrls:true,headers:[{source:'sw.js',headers:[{key:'Cache-Control',value:'no-cache'}]}]})).listen(port,host,()=>console.log('Haru preview: http://'+host+':'+port));
