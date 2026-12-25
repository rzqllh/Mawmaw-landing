"use client";

export default function GlobalError({reset}: {reset:()=>void}) {
  return (
    <html lang="id">
      <body style={{margin:0,background:"#f7f6f2",color:"#112019",fontFamily:"system-ui,sans-serif",minHeight:"100dvh",display:"grid",placeItems:"center",padding:"24px"}}>
        <main style={{maxWidth:"480px",width:"100%"}}>
          <h1 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:"2rem"}}>Mawmaw Interior belum dapat dimuat</h1>
          <p style={{color:"#536357",lineHeight:1.6}}>Terjadi kendala saat membuka halaman. Silakan coba lagi.</p>
          <button type="button" onClick={reset} style={{minHeight:"44px",padding:"12px 20px",border:0,borderRadius:"10px",background:"#112019",color:"#fffefa",font:"inherit"}}>Coba lagi</button>
        </main>
      </body>
    </html>
  );
}
