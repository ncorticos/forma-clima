// A palavra ENCOSTO nas paredes encostadas ao edifício do lado, desenhada a traços (serve o 3D, o mapa e as maquetas).
(()=>{
const G={E:[[[4,6],[0,6],[0,0],[4,0]],[[0,3],[3,3]]],N:[[[0,0],[0,6],[4,0],[4,6]]],C:[[[4,5],[3,6],[1,6],[0,5],[0,1],[1,0],[3,0],[4,1]]],
 O:[[[1,0],[3,0],[4,1],[4,5],[3,6],[1,6],[0,5],[0,1],[1,0]]],S:[[[4,5],[3,6],[1,6],[0,5],[0,4],[1,3],[3,3],[4,2],[4,1],[3,0],[1,0],[0,1]]],T:[[[0,6],[4,6]],[[2,6],[2,0]]]};
// x para a direita de quem olha a parede, y para cima; origem no centro da palavra
globalThis.Encosto27=(largura,altura)=>{
 const h=Math.min(1.4,largura*.82/6.6,altura*.2);if(!(h>.12))return null;
 const u=h/6,passo=6*u,total=6*passo+4*u,tracos=[];
 [...'ENCOSTO'].forEach((c,i)=>{for(const linha of G[c])for(let j=0;j<linha.length-1;j++)tracos.push([linha[j],linha[j+1]].map(([x,y])=>[i*passo+x*u-total/2,y*u-h/2]));});
 return {h,largura:total,esp:h*.075,cartela:[total/2+h*.45,h*.95],tracos};
};
})();
