import { serializeJsonLd } from './serializeJsonLd'

type JsonLdValue = Record<string, unknown>

export type JsonLdProps = {
  data: JsonLdValue | JsonLdValue[]
}

export const JsonLd = ({ data }: JsonLdProps) => {
  const items = Array.isArray(data) ? data : [data]

  return (
    <>
      {items.map((item) => {
        const json = serializeJsonLd(item)
        const key = [
          item['@type'],
          item['@id'],
          item.url,
          item.name,
          item.headline,
        ]
          .filter((value) => typeof value === 'string' && value)
          .join('|')

        return (
          <script
            key={key || json}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: json }}
          />
        )
      })}
    </>
  )
}
