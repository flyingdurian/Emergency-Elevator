// Stored (uncompressed) zip so a package can be downloaded without a library.
function crc32(bytes){
 let c=0xffffffff;
 for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^(c&1?0xedb88320:0);}
 return (c^0xffffffff)>>>0;
}
function u16(n){return [n&255,(n>>>8)&255];}
function u32(n){return [n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255];}
export function zipStore(files){
 const parts=[],central=[];let offset=0;
 for(const file of files){
  const name=new TextEncoder().encode(file.name),data=file.data,crc=crc32(data);
  const local=[80,75,3,4,...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0)];
  parts.push(new Uint8Array(local),name,data);
  central.push(new Uint8Array([80,75,1,2,...u16(20),...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(data.length),...u32(data.length),...u16(name.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(offset)]),name);
  offset+=local.length+name.length+data.length;
 }
 const centralStart=offset;for(const part of central){parts.push(part);offset+=part.length;}
 const end=new Uint8Array([80,75,5,6,...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(offset-centralStart),...u32(centralStart),...u16(0)]);
 parts.push(end);
 return new Blob(parts,{type:'application/zip'});
}
export function downloadBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);}
