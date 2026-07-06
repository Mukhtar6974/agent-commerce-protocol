export const PageTitle=({eyebrow,title,subtitle,action})=><div className="page-title"><div><span>{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
export const PanelHead=({title,meta})=><div className="panel-head"><h2>{title}</h2><span>{meta}</span></div>;
export const Loading=()=> <div className="loading"><i/><span>Synchronizing agent economy…</span></div>;
export const EmptyState=({icon:Icon,title,children,action})=><section className="empty-state">{Icon&&<Icon/>}<h2>{title}</h2><p>{children}</p>{action}</section>;
