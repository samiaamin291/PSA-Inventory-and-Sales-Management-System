export default function ModulePage({ title }) {
  return (
    <section className="module-page inventory-page">
      <div className="module-toolbar">
        <div>
          <h1>{title}</h1>
          <p>Open a module from the navigation to manage its records.</p>
        </div>
      </div>
      <div className="inventory-card">
        <div className="inventory-empty" role="status">
          This section is not available. Choose one of the connected modules from the sidebar.
        </div>
      </div>
    </section>
  );
}
