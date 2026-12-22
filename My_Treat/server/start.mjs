import {createServer} from 'node:http';
import {execFile} from 'node:child_process';
import {createApp} from './app.mjs';
const port=Number(process.env.PORT||42568);
const origin='http://localhost:'+port;
const app=createApp(origin);
setInterval(app.prune,60000).unref();

createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self' https://api.open-meteo.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'");
  if(req.headers.host!=='localhost:'+port || !req.url.startsWith('/')){
    res.writeHead(403);res.end('Open '+origin);return;
  }
  try {
    const data=[];let size=0;
    for await(const chunk of req) {
      if((size+=chunk.length)>16384){res.writeHead(413);res.end();return}
      data.push(chunk);
    }
    const response=await app.handle(new Request(origin+req.url,{method:req.method,headers:req.headers,
      body:size?Buffer.concat(data):undefined}));
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {res.writeHead(500);res.end('Request failed.')}
}).on('error',err=>{
  console.error('Could not open '+origin+' ('+err.code+').'+(err.code==='EADDRINUSE'?' Try PORT=42569 npm start.':''));
  process.exitCode=1;
}).listen(port,'127.0.0.1',()=>{
  console.log('My Treat is open locally at '+origin);
  if(process.platform==='darwin' && process.env.MY_TREAT_OPEN==='1'){
    execFile('/usr/bin/open',[origin],err=>{if(err)console.log('Open '+origin+' in your browser.')});
  }
});
