import CostDemo from "@/components/CostDemo";

export default function Home() {
  return (
    <main>
      <header className="hero">
        <nav>
          <div className="brand">Food AI <span>v3</span></div>
          <div className="nav-note">家庭食材管理</div>
        </nav>
        <div className="hero-copy">
          <span className="eyebrow">第二階段更新</span>
          <h1>保留公克，也讓每一筆食譜單位都能修改。</h1>
          <p>新增完整常用單位、食譜編輯、自動單位建議與異常成本阻擋。系統不會自行亂換算；偵測有疑問時，會先提示並由使用者確認修正。</p>
        </div>
      </header>

      <CostDemo />

      <section className="card roadmap">
        <span className="eyebrow">本次完成</span>
        <h2>v3 單位與食譜修正功能</h2>
        <div className="steps">
          <div><b>1</b><span>公克、公斤、毫升、公升與生活單位並存</span></div>
          <div><b>2</b><span>食譜食材名稱、數量、單位皆可修改</span></div>
          <div><b>3</b><span>依食材名稱提示常用單位並提供一鍵修正</span></div>
          <div><b>4</b><span>不相容單位與異常高額成本會停止計算</span></div>
        </div>
      </section>
    </main>
  );
}
