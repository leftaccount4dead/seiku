'use client'

import { useState } from 'react'
import { Check, Clock3, Code2, Copy, Eye, Plus, Sparkles, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/form/fields'
import { BotAvatar } from '@/components/bot-avatar'
import { cn } from '@/lib/utils'

type EmbedField = {
  id: string
  name: string
  value: string
  inline: boolean
}

type DiscordEmbed = {
  author?: { name: string; url?: string }
  title?: string
  url?: string
  description?: string
  color: number
  fields?: Array<{ name: string; value: string; inline: boolean }>
  thumbnail?: { url: string }
  image?: { url: string }
  footer?: { text: string }
  timestamp?: string
}

const accentColors = [
  { label: 'Ocean', value: '#52b3e5' },
  { label: 'Violet', value: '#a78bfa' },
  { label: 'Mint', value: '#56d6a1' },
  { label: 'Sunset', value: '#f39b72' },
]

function safeHttpUrl(value: string) {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : ''
  } catch {
    return ''
  }
}

function safeImageUrl(value: string) {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' ? url.toString() : ''
  } catch {
    return ''
  }
}

export function EmbedPlayground() {
  const [author, setAuthor] = useState('')
  const [authorUrl, setAuthorUrl] = useState('')
  const [title, setTitle] = useState('A community update')
  const [titleUrl, setTitleUrl] = useState('')
  const [message, setMessage] = useState('')
  const [description, setDescription] = useState('A clear, polished message for your Discord community.')
  const [accent, setAccent] = useState(accentColors[0].value)
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [footer, setFooter] = useState('')
  const [includeTimestamp, setIncludeTimestamp] = useState(false)
  const [timestamp, setTimestamp] = useState('')
  const [fields, setFields] = useState<EmbedField[]>([])
  const [editorMode, setEditorMode] = useState<'build' | 'json'>('build')
  const [copyMessage, setCopyMessage] = useState('')

  const parsedTitleUrl = safeHttpUrl(titleUrl)
  const parsedAuthorUrl = safeHttpUrl(authorUrl)
  const parsedThumbnailUrl = safeImageUrl(thumbnailUrl)
  const parsedImageUrl = safeImageUrl(imageUrl)
  const activeFields = fields.filter((field) => field.name.trim() && field.value.trim())
  const embedCharacterCount = title.length + description.length + author.length + footer.length + activeFields.reduce((total, field) => total + field.name.length + field.value.length, 0)
  const overCharacterLimit = embedCharacterCount > 6000
  const hasEmbedContent = Boolean(title.trim() || description.trim() || author.trim() || footer.trim() || activeFields.length || parsedThumbnailUrl || parsedImageUrl)

  const embed: DiscordEmbed = { color: Number.parseInt(accent.slice(1), 16) }
  if (author.trim()) embed.author = { name: author.trim(), ...(parsedAuthorUrl ? { url: parsedAuthorUrl } : {}) }
  if (title.trim()) embed.title = title.trim()
  if (parsedTitleUrl) embed.url = parsedTitleUrl
  if (description.trim()) embed.description = description.trim()
  if (activeFields.length) embed.fields = activeFields.map(({ name, value, inline }) => ({ name: name.trim(), value: value.trim(), inline }))
  if (parsedThumbnailUrl) embed.thumbnail = { url: parsedThumbnailUrl }
  if (parsedImageUrl) embed.image = { url: parsedImageUrl }
  if (footer.trim()) embed.footer = { text: footer.trim() }
  if (includeTimestamp && timestamp) embed.timestamp = timestamp

  const payload = JSON.stringify({ ...(message.trim() ? { content: message.trim() } : {}), embeds: [embed] }, null, 2)

  async function copyJson() {
    try {
      await navigator.clipboard.writeText(payload)
      setCopyMessage('Discord JSON copied to your clipboard.')
    } catch {
      setCopyMessage('Clipboard access is unavailable in this browser.')
    }
  }

  function addField() {
    if (fields.length >= 25) return
    setFields((current) => [...current, { id: crypto.randomUUID(), name: '', value: '', inline: false }])
  }

  function resetBuilder() {
    setAuthor('')
    setAuthorUrl('')
    setTitle('')
    setTitleUrl('')
    setMessage('')
    setDescription('')
    setAccent(accentColors[0].value)
    setThumbnailUrl('')
    setImageUrl('')
    setFooter('')
    setIncludeTimestamp(false)
    setTimestamp('')
    setFields([])
    setCopyMessage('')
  }

  return (
    <section id="embeds" aria-labelledby="embed-builder-title" className="scroll-mt-24 border-b border-border/70">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-12">
          <div className="flex flex-col items-start gap-4 lg:sticky lg:top-28">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-primary"><Sparkles className="size-3.5" aria-hidden /> Embed studio</p>
            <h1 id="embed-builder-title" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Build a message that feels like your server.</h1>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">Shape the details, add images and fields, and watch the Discord-style preview update as you go.</p>
            <div className="flex items-start gap-2 rounded-lg border border-border bg-card/60 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
              <Eye className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
              Preview and JSON only. Nothing is sent to Discord or saved to your bot.
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card/45 shadow-xl shadow-black/10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3 sm:px-4">
              <div className="inline-flex items-center rounded-lg border border-border bg-background/70 p-1" aria-label="Builder view">
                <button type="button" aria-pressed={editorMode === 'build'} onClick={() => setEditorMode('build')} className={cn('inline-flex h-8 items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', editorMode === 'build' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                  <Eye className="size-3.5" aria-hidden /> Build
                </button>
                <button type="button" aria-pressed={editorMode === 'json'} onClick={() => setEditorMode('json')} className={cn('inline-flex h-8 items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', editorMode === 'json' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                  <Code2 className="size-3.5" aria-hidden /> JSON
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn('hidden font-mono text-[10px] sm:inline', overCharacterLimit ? 'text-destructive' : 'text-muted-foreground')}>
                  {embedCharacterCount}/6000 chars
                </span>
                <Button type="button" variant="ghost" size="sm" onClick={resetBuilder} className="text-muted-foreground">Reset</Button>
                <Button type="button" size="sm" onClick={copyJson} disabled={!hasEmbedContent || overCharacterLimit}>
                  <Copy data-icon="inline-start" aria-hidden /> Copy JSON
                </Button>
              </div>
            </div>

            <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
              <div className="min-w-0 border-b border-border p-4 sm:p-5 lg:border-b-0 lg:border-r">
                {editorMode === 'build' ? (
                  <div className="flex flex-col gap-5">
                    <Field label="Message text" htmlFor="embed-message" hint={`${message.length}/2000 · optional text above the embed`}>
                      <Textarea id="embed-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} rows={2} placeholder="Add a message above the embed" />
                    </Field>

                    <fieldset className="flex flex-col gap-3">
                      <legend className="text-sm font-semibold">Embed content</legend>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Author" htmlFor="embed-author" hint={`${author.length}/256`}>
                          <Input id="embed-author" value={author} onChange={(event) => setAuthor(event.target.value)} maxLength={256} placeholder="Server team" />
                        </Field>
                        <Field label="Author link" htmlFor="embed-author-url">
                          <Input id="embed-author-url" type="url" value={authorUrl} onChange={(event) => setAuthorUrl(event.target.value)} placeholder="https://example.com" />
                        </Field>
                      </div>
                      <Field label="Title" htmlFor="embed-title" hint={`${title.length}/256`}>
                        <Input id="embed-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={256} placeholder="A useful title" />
                      </Field>
                      <Field label="Title link" htmlFor="embed-title-url">
                        <Input id="embed-title-url" type="url" value={titleUrl} onChange={(event) => setTitleUrl(event.target.value)} placeholder="https://example.com/updates" />
                      </Field>
                      <Field label="Description" htmlFor="embed-description" hint={`${description.length}/4096`}>
                        <Textarea id="embed-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={4096} placeholder="Add the main details for your message" />
                      </Field>
                    </fieldset>

                    <fieldset className="flex flex-col gap-3">
                      <legend className="text-sm font-semibold">Accent color</legend>
                      <div className="flex flex-wrap items-center gap-2">
                        {accentColors.map((color) => (
                          <button key={color.value} type="button" aria-label={`${color.label} accent`} aria-pressed={accent === color.value} onClick={() => setAccent(color.value)} className={cn('flex size-8 items-center justify-center rounded-full border transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', accent === color.value ? 'border-foreground' : 'border-border')} style={{ backgroundColor: color.value }}>
                            {accent === color.value && <Check className="size-4 text-background" aria-hidden />}
                          </button>
                        ))}
                        <label htmlFor="embed-custom-color" className="sr-only">Custom accent color</label>
                        <Input id="embed-custom-color" type="color" value={accent} onChange={(event) => setAccent(event.target.value)} className="h-9 w-12 cursor-pointer p-1" />
                      </div>
                    </fieldset>

                    <section aria-labelledby="embed-fields-title" className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h3 id="embed-fields-title" className="text-sm font-semibold">Fields</h3>
                          <p className="mt-1 text-xs text-muted-foreground">Add up to 25 rows to organize information.</p>
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={addField} disabled={fields.length >= 25}>
                          <Plus data-icon="inline-start" aria-hidden /> Add field
                        </Button>
                      </div>
                      {fields.map((field, index) => (
                        <fieldset key={field.id} className="flex flex-col gap-3 rounded-xl border border-border bg-background/40 p-3">
                          <legend className="sr-only">Embed field {index + 1}</legend>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-muted-foreground">Field {index + 1}</span>
                            <Button type="button" variant="ghost" size="icon" aria-label={`Remove field ${index + 1}`} onClick={() => setFields((current) => current.filter((item) => item.id !== field.id))}>
                              <Trash2 aria-hidden />
                            </Button>
                          </div>
                          <Field label="Name" htmlFor={`embed-field-${field.id}-name`} hint={`${field.name.length}/256`}>
                            <Input id={`embed-field-${field.id}-name`} value={field.name} onChange={(event) => setFields((current) => current.map((item) => item.id === field.id ? { ...item, name: event.target.value } : item))} maxLength={256} placeholder="Field name" />
                          </Field>
                          <Field label="Value" htmlFor={`embed-field-${field.id}-value`} hint={`${field.value.length}/1024`}>
                            <Textarea id={`embed-field-${field.id}-value`} value={field.value} onChange={(event) => setFields((current) => current.map((item) => item.id === field.id ? { ...item, value: event.target.value } : item))} maxLength={1024} rows={2} placeholder="Field details" />
                          </Field>
                          <label className="inline-flex w-fit items-center gap-2 text-xs text-muted-foreground">
                            <input type="checkbox" checked={field.inline} onChange={(event) => setFields((current) => current.map((item) => item.id === field.id ? { ...item, inline: event.target.checked } : item))} className="size-4 accent-primary" />
                            Display inline
                          </label>
                        </fieldset>
                      ))}
                    </section>

                    <fieldset className="flex flex-col gap-3">
                      <legend className="text-sm font-semibold">Media & footer</legend>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Thumbnail URL" htmlFor="embed-thumbnail" hint="HTTPS image URL">
                          <Input id="embed-thumbnail" type="url" value={thumbnailUrl} onChange={(event) => setThumbnailUrl(event.target.value)} placeholder="https://example.com/thumb.png" />
                        </Field>
                        <Field label="Image URL" htmlFor="embed-image" hint="HTTPS image URL">
                          <Input id="embed-image" type="url" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="https://example.com/image.png" />
                        </Field>
                      </div>
                      <Field label="Footer text" htmlFor="embed-footer" hint={`${footer.length}/2048`}>
                        <Input id="embed-footer" value={footer} onChange={(event) => setFooter(event.target.value)} maxLength={2048} placeholder="Optional footer note" />
                      </Field>
                      <label className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground">
                        <input type="checkbox" checked={includeTimestamp} onChange={(event) => {
                          const enabled = event.target.checked
                          setIncludeTimestamp(enabled)
                          setTimestamp(enabled ? new Date().toISOString() : '')
                        }} className="size-4 accent-primary" />
                        <Clock3 className="size-4" aria-hidden />
                        Include current timestamp
                      </label>
                    </fieldset>
                    {overCharacterLimit && <p className="text-sm text-destructive" role="alert">Discord embeds can contain up to 6,000 characters across their text fields.</p>}
                  </div>
                ) : (
                  <div className="flex min-h-80 flex-col gap-3">
                    <div>
                      <h3 className="text-sm font-semibold">Discord message JSON</h3>
                      <p className="mt-1 text-xs text-muted-foreground">Copy this payload into your bot or Discord tooling.</p>
                    </div>
                    <pre className="max-h-[36rem] min-h-72 overflow-auto rounded-xl border border-border bg-background p-4 font-mono text-xs leading-5 text-muted-foreground"><code>{payload}</code></pre>
                  </div>
                )}
                <p className="mt-4 min-h-5 text-xs text-muted-foreground" role="status" aria-live="polite">{copyMessage}</p>
              </div>

              <aside className="flex min-h-[28rem] flex-col justify-center bg-[radial-gradient(ellipse_at_center,oklch(1_0_0/4%),transparent_70%)] p-4 sm:p-6" aria-label="Live Discord embed preview">
                <div className="mb-3 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  <span>Live preview</span>
                  <span className="rounded-full border border-border bg-background/70 px-2 py-1">Discord</span>
                </div>
                <article className="rounded-xl bg-secondary/70 p-4 shadow-xl shadow-black/10">
                  {message.trim() && <p className="mb-3 whitespace-pre-wrap break-words text-sm leading-6">{message}</p>}
                  <div className="flex items-start gap-3">
                    <BotAvatar className="size-9 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-medium">Your bot</span>
                        <span className="rounded bg-primary px-1 py-0.5 text-[9px] font-semibold text-primary-foreground">BOT</span>
                        <span className="text-muted-foreground">Today at 12:00 PM</span>
                      </div>
                      <div className="relative overflow-hidden rounded-md border border-border bg-background/85 p-4" style={{ borderLeftColor: accent, borderLeftWidth: '3px' }}>
                        {parsedThumbnailUrl && <img src={parsedThumbnailUrl} alt="Embed thumbnail preview" className="mb-3 size-20 rounded-md object-cover sm:float-right sm:mb-2 sm:ml-4" />}
                        {author.trim() && (
                          <p className="mb-2 text-xs font-semibold" style={{ color: accent }}>
                            {parsedAuthorUrl ? <a href={parsedAuthorUrl} target="_blank" rel="noreferrer" className="hover:underline">{author}</a> : author}
                          </p>
                        )}
                        {title.trim() && (
                          <h3 className="text-sm font-semibold" style={{ color: accent }}>
                            {parsedTitleUrl ? <a href={parsedTitleUrl} target="_blank" rel="noreferrer" className="hover:underline">{title}</a> : title}
                          </h3>
                        )}
                        {description.trim() && <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{description}</p>}
                        {activeFields.length > 0 && (
                          <div className="mt-4 grid gap-3" style={{ gridTemplateColumns: activeFields.some((field) => field.inline) ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' }}>
                            {activeFields.map((field) => (
                              <div key={field.id} className={cn(field.inline ? '' : 'col-span-full')}>
                                <p className="text-xs font-semibold">{field.name}</p>
                                <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-muted-foreground">{field.value}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {parsedImageUrl && <img src={parsedImageUrl} alt="Embed image preview" className="mt-4 max-h-64 w-full rounded-md object-cover" />}
                        {footer.trim() && <p className="mt-4 border-t border-border pt-3 text-[11px] text-muted-foreground">{footer}</p>}
                        {includeTimestamp && timestamp && <p className="mt-1 text-[10px] text-muted-foreground">{new Date(timestamp).toLocaleString()}</p>}
                        {!author.trim() && !title.trim() && !description.trim() && !activeFields.length && !parsedImageUrl && !parsedThumbnailUrl && !footer.trim() && <p className="text-sm text-muted-foreground">Your embed preview will appear here.</p>}
                      </div>
                    </div>
                  </div>
                </article>
                <p className="mt-3 text-center text-[10px] text-muted-foreground">Changes are previewed locally; nothing is posted.</p>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
