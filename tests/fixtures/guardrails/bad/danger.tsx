export function Bad() {
  return <div dangerouslySetInnerHTML={{ __html: "<b>x</b>" }} />;
}
