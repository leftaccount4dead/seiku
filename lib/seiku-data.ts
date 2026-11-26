export const INVITE_URL = process.env.NEXT_PUBLIC_SEIKU_INVITE_URL ?? ''
export const SUPPORT_URL = 'https://discord.gg/kgfmjpuUJ8'
export const DOCS_URL = process.env.NEXT_PUBLIC_SEIKU_DOCS_URL ?? ''

export const COMMANDS_URL = '/api/commands'
export const STATUS_URL = '/api/status'

export const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return response.json()
}

export type CommandEntry = {
  name: string
  aliases: string[]
  permissions?: string[]
}

export type Extension = {
  name: string
  commands: CommandEntry[]
}

export function parseCommands(data: unknown): Extension[] {
  if (!data || typeof data !== 'object') return []
  return Object.entries(data as Record<string, unknown>).map(([extensionName, rawCommands]) => {
    const commands: CommandEntry[] =
      rawCommands && typeof rawCommands === 'object'
        ? Object.entries(rawCommands as Record<string, any>).map(([commandName, info]) => ({
            name: commandName,
            aliases: Array.isArray(info?.aliases) ? info.aliases : [],
            permissions: Array.isArray(info?.permissions) ? info.permissions : undefined,
          }))
        : []
    return { name: extensionName, commands }
  })
}

type SavedCommand = { aliases: string[] }

function savedGroup(rows: string): Record<string, SavedCommand> {
  return Object.fromEntries(
    rows.trim().split('\n').map((row) => {
      const [name, aliasList = ''] = row.trim().split('|', 2)
      return [name, { aliases: aliasList ? aliasList.split(',').map((alias) => alias.trim()) : [] }]
    }),
  )
}

export const SAVED_COMMANDS = {
  Moderation: savedGroup(`
purge|clear,prune
purge messages
purge user
purge links
purge bots
purge invites
purge embeds
purge images
purge files|attachments
purge stickers
purge emojis|emotes
purge mentions
purge humans
purge webhooks
purge contains
purge startswith|starts
purge endswith|ends
purge reactions
purge after
purge between
warnactions|warnaction
warnactions expiry|expire
warnactions set
warnactions remove|unset,delete
ban
softban
unban
tempban
kick
mute
unmute
timeout
untimeout
warn
warnings
clearwarnings
case
cases
reason
modhistory
modstats
nick
lock
unlock
slowmode
nuke
massban
masskick
jail
unjail
jaillist|jailed
setjail
imute
iunmute
rmute
runmute
moveall
drag
voicekick
lockall
unlockall
topic
newmembers`),
  ModExtra: savedGroup(`
hardban
hardban remove|unban,delete
hardban list
forcenick|fn,lockname
forcenick remove|clear,unlock,delete
forcenick list
note|notes
note add
note list|view
note remove|delete,del
note clear
stickyroles|stickyrole
dehoist`),
  Automod: savedGroup(`
automod
automod status|config,settings
automod enable
automod disable
automod spam
automod caps
automod links
automod invites
automod scam|phishing
automod mentions
automod massmention
automod duplicates
automod emoji
automod attachments
automod joins
automod words
automod phrases
automod actions
automod exemptions`),
  Antinuke: savedGroup(`
antinuke
antinuke status|config,settings,list
antinuke enable
antinuke disable
antinuke punishment
antinuke window
antinuke rule
antinuke owner|admin
antinuke admins|owners
antinuke botadd|bots
antinuke ban
antinuke kick
antinuke channel|channels
antinuke role|roles
antinuke webhook|webhooks
antinuke emoji|emojis,emote,emotes
antinuke vanity
antinuke members|member,prune
antinuke server|guild
antinuke integrations|integration
antinuke everyone|massmention
antinuke permissions|perms
antinuke whitelist
antinuke incidents
antinuke release`),
  Raid: savedGroup(`
raid
raid status|config,settings
raid enable
raid disable
raid mode
raid threshold
raid action
raid lockdown
raid unlock
raid verify
raid joins
raid activity
raid whitelist
raid reset
raid report`),
  Verification: savedGroup(`
verify|verification
verify setup
verify enable
verify disable
verify role
verify channel
verify message
verify reset
verify status`),
  Utility: savedGroup(`
userinfo
avatar
banner
perms
joined
created
serverinfo
membercount
servericon
serverbanner
roleinfo
channelinfo
roles
channels
bots
invites
emoji|emote
emoji add|steal,upload,create,yoink,grab
emoji delete|remove,rm,del
emoji rename
emoji list|all
emoji info
emojiinfo
snowflake
ping
uptime
status
help`),
  Configuration: savedGroup(`
permissions
permissions modrole
permissions adminrole
permissions grant
permissions revoke
permissions view
api
api enable
api disable
api key
api revoke
api webhook
setup
settings
config
config-check
modules
language
prefix
timezone
dashboard
reset
export
import
disable
enable
disabledcommands|disabled`),
  Logging: savedGroup(`
logs
logs status|config,settings
logs channel
logs clear
logs ignore
logs ignore list
logs moderation
logs messages
logs members
logs roles
logs channels
logs server
logs voice
logs joins
logs bots
logs webhooks
logs integrations`),
  Roles: savedGroup(`
role
role add
role remove
role temp|temporary
role templist|temps
role create
role delete
role rename
role color|colour
role info
role members
role hoist
role mentionable
role hierarchy
autorole
autorole show
autorole add
autorole remove
autorole bots
reactionroles|rr
reactionroles create
reactionroles menu
roleall
roleclear`),
  Welcome: savedGroup(`
welcome
welcome enable
welcome disable
welcome channel
welcome message
welcome test
goodbye
goodbye enable
goodbye disable
goodbye channel
goodbye message
goodbye test`),
  Tickets: savedGroup(`
ticket|tickets
ticket setup
ticket panel
ticket category
ticket staff
ticket open
ticket close
ticket claim
ticket unclaim
ticket add
ticket remove
ticket rename
ticket lock
ticket unlock
ticket reopen
ticket transcript
modmail
modmail enable
modmail disable
close`),
  Giveaways: savedGroup(`
giveaway|gw,giveaways
giveaway start
giveaway end
giveaway reroll
giveaway pause
giveaway resume
giveaway cancel
giveaway info
giveaway list
giveaway entrants`),
  Polls: savedGroup(`
poll|polls
poll create
poll multi
poll anonymous|anon
poll close
poll results
poll list`),
  ServerManagement: savedGroup(`
server
server lock
server unlock
server announcement
server rules
server info
server audit
server backup
server restore
server health
server modules`),
  Engagement: savedGroup(`
xp
xp show
xp add
xp remove
levels
levels enable
levels disable
levels rate
levels announce
levels reward
levels noxp
levels voicexp
levels multiplier|mult
levels stack
levels config|status,settings
level
rank
leaderboard
daily
streak
profile
rep
reputation`),
  Fun: savedGroup(`
fun
fun 8ball
fun coinflip
fun dice
fun choose
fun random
fun ship
fun rate
fun roast
fun compliment
fun joke
fun fact
fun quote
fun meme`),
  Stats: savedGroup(`
stats
stats overview
stats members
stats messages
stats moderation
stats joins
stats channels
stats roles
stats bots
stats automod
stats export`),
  Developer: savedGroup(`
dev
dev debug
dev permcheck
dev latency
dev shard
dev cache
dev events
dev errors
dev healthcheck
dev version
dev reload
dev reloadall
dev changelog`),
  Embeds: savedGroup(`
theme
theme show
theme accent
theme footer
theme timestamp
theme icon
theme reset`),
  BoosterRole: savedGroup(`
boosterrole|br
boosterrole create|set,make,new
boosterrole color|colour
boosterrole rename
boosterrole icon
boosterrole random
boosterrole remove|delete
boosterrole link
boosterrole base
boosterrole limit
boosterrole award
boosterrole filter
boosterrole cleanup
boosterrole list`),
  Content: savedGroup(`
stickymessage|sticky
stickymessage add
stickymessage remove
stickymessage view
stickymessage list
autoresponder|ar
autoresponder add
autoresponder remove|delete
autoresponder list
autoresponder variables
autoresponder strict
autoresponder reset
imgonly|gallery
imgonly add
imgonly remove
imgonly list`),
  Suggestions: savedGroup(`
suggest
suggest approve
suggest deny|reject
suggest consider
suggest progress
suggest reset
suggest reply
suggest approvereview
suggest set
suggest reviewchannel
suggest review
suggest threads
suggest anonymous|anon
suggest ignore
suggest config
suggest list`),
  Quotes: savedGroup(`
quote|q
quotes|quotebook
quotes from|by,user
quotes random|rand
quotes delete|remove,rm`),
  VoiceMaster: savedGroup(`
voice|vc,vm
voice lock
voice unlock
voice hide|ghost
voice unhide|reveal,unghost
voice name|rename
voice limit
voice bitrate
voice region
voice permit|allow
voice reject|deny,block
voice kick|disconnect
voice transfer
voice claim
voice info|status
voicemaster|vmsetup
voicemaster setup
voicemaster panel|repost
voicemaster category
voicemaster jtc
voicemaster defaultname
voicemaster defaultlimit
voicemaster defaultbitrate
voicemaster config
voicemaster reset|disable`),
  Music: savedGroup(`
playlist|pl
playlist save
playlist load|play
playlist list
playlist delete|remove
music|mc
music settings|config
music djrole
music maxqueue
music defaultvolume|defaultvol
play|p
search|find
skip|s,next
stop|clearqueue
pause
resume|unpause
nowplaying|np,current
queue|que
remove
shuffle
loop|repeat
volume|vol
seek
autoplay|radio
filter|filters,fx
lyrics|ly
join|summon,connect
leave|disconnect,dc,fuckoff
grab|save`),
  Snipe: savedGroup(`
snipe
editsnipe|esnipe
reactionsnipe|rsnipe
reactionhistory|rhistory
clearsnipe|csnipe`),
  Reminders: savedGroup(`
remindme|remind
reminders|myreminders
forgetreminder|delreminder,cancelreminder`),
  Starboard: savedGroup(`
starboard|stars
starboard channel
starboard threshold
starboard emoji
starboard selfstar
starboard ignore
starboard disable
starboard config|status,settings`),
  AFK: savedGroup(`afk`),
  Tags: savedGroup(`
tag|t
tag create|add
tag edit
tag delete|remove
tag rename
tag raw
tag info
tag list|all
tag top`),
  Announcements: savedGroup(`
announce|announcement,schedule
announce every|recurring,repeat
announce list
announce cancel|delete,remove`),
  LastFM: savedGroup(`
fm|lastfm,lfm
fm set|link
fm unset|unlink,remove
fm recent|last,history
fm profile|info,stats
fm topartists|ta,artists
fm toptracks|tt,tracks
fm topalbums|tl,albums
fm cover|art
fm whoknows|wk
fm reactions|react,votes`),
  Aliases: savedGroup(`
alias|aliases
alias add|create,set
alias remove|delete,rm,del
alias list|ls,all
alias clear`),
  Social: savedGroup(`
socials|social
socials autoembed|auto,toggle
socials suppress
tiktok|tt
instagram|ig,insta
youtube|yt
twitter|x,tweet
reddit|rd
repost|dl,vid,grabvid`),
  Reference: savedGroup(`
translate|tr,trans
define|def,dictionary,dict`),
  EmbedBuilder: savedGroup(`embed|embedbuilder,makeembed`),
  Highlights: savedGroup(`
highlight|hl
highlight add
highlight remove|rm,del,delete
highlight list|ls
highlight clear`),
  Birthdays: savedGroup(`
birthday|bday,bd
birthday set
birthday remove|unset,clear,delete
birthday list|upcoming,soon
birthday channel
birthday role
birthday message`),
  Counting: savedGroup(`
counting|count
counting channel|set,here
counting disable|off,stop
counting reset
counting setcount|jump
counting repeat`),
  CounterChannels: savedGroup(`
counter|counters,statchannel
counter add|create,new
counter remove|delete,rm`),
}