// A headline that lands one word at a time.
export default function Words({ text, as: Tag = 'h1', className = '' }) {
  return (
    <Tag className={'words ' + className} key={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} style={{ '--i': i }}>{w} </span>
      ))}
    </Tag>
  )
}
