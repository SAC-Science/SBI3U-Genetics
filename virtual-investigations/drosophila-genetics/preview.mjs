// Local preview only. Serve the static pages and assets on the loopback interface.
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {extname, resolve, sep} from "node:path";

const root = fileURLToPath(new URL("../../",import.meta.url));
const lab = "/virtual-investigations/drosophila-genetics/";
const types = {".mjs":"text/javascript",".js":"text/javascript",".css":"text/css",
  ".html":"text/html",".jpg":"image/jpeg",".svg":"image/svg+xml",".png":"image/png"};
createServer(async (req,res)=>{
  try {
    const url = new URL(req.url,"http://127.0.0.1");
    if (url.pathname === "/") return res.writeHead(302,{Location:lab}).end();
    const path = resolve(root, "."+decodeURIComponent(url.pathname)+(url.pathname.endsWith("/")?"index.html":""));
    const type = types[extname(path)];
    if (!type || !path.startsWith(root) || path.slice(root.length).split(sep).some(p=>p.startsWith(".")) ||
        path.endsWith("preview.mjs") || !["GET","HEAD"].includes(req.method)) {
      return res.writeHead(404).end();
    }
    const data = await readFile(path);
    res.writeHead(200,{"Content-Type":type,"Cache-Control":"no-store"}).end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(8173,"127.0.0.1",()=>console.log("http://127.0.0.1:8173"+lab));
