// Applet ID: jV42tHKc-get-a-beautiful-photo-from-nasa-to-your-inbox-every-monday
if (Meta.currentUserTime.day() !== 1) {
  Email.sendMeEmail.skip("Skipping today's photo — this Applet only delivers photos on Mondays.");
}

// ================================================================================

// Applet ID: vs2NuKkR-get-a-phone-call-alert-when-a-door-is-opened-during-sleeping-hours
var hour = Meta.currentUserTime.hour()

if (hour < 22 && hour > 6) {
  PhoneCall.callMyPhone.skip("Not during sleeping hours")
}

else{

}

// ================================================================================

// Applet ID: uLSKCunX-begin-recording-when-motion-is-detected-during-the-workday
var Day = Meta.currentUserTime.day()
var
 Hour
  =
   Meta.currentUserTime.hour()

if (Day = 6) {
  Arlo.record.skip("Not a weekday")
}

if (Day = 7) {
  Arlo.record.skip("Not a weekday")
}

if (Hour > 17 || Hour < 9) {
  Arlo.record.skip("Not working hours")
}

// ================================================================================

// Applet ID: t39XYcms-save-top-sfgate-stories-to-your-ios-reading-list
var title = Trigger.EntryTitle
var subject = 'Mission'

if (title.indexOf(subject) < 0) {
   IosReadingList.createReadingListItem.skip("Not related to the Mission")
}

// ================================================================================

// Applet ID: PET4eKRt-get-a-weekly-digest-of-alphabet-stories
var title = Trigger.EntryTitle
var subject1 = 'Google'
var subject2 = 'Alphabet'

if (title.indexOf(subject1) < 0 && title.indexOf(subject2) < 0) {
   EmailDigest.sendWeeklyEmail.skip("Not related to Google")
}

// ================================================================================

// Applet ID: mkG2uz7p-get-a-weekly-digest-of-apple-stories
var title = Trigger.EntryTitle
var subject = 'Apple'

if (title.indexOf(subject) < 0) {
   EmailDigest.sendWeeklyEmail.skip("Not related to Apple")
}

// ================================================================================

// Applet ID: mu682cfp-share-the-newest-climate-science-articles-on-twitter
var title = Trigger.EntryTitle.toLowerCase()
var keyword1 = 'climate'
var keyword2 = 'climate change'
var keyword3 = 'global warming'

if (title.indexOf(keyword1) < 0 && title.indexOf(keyword2) < 0 && title.indexOf(keyword3) < 0) {
   Twitter.postNewTweet.skip("Not related to climate science")
}

// ================================================================================

// Applet ID: TkyK7b9J-get-a-notification-when-there-s-a-new-ask-slashdot-article
var title = Trigger.EntryTitle
var subject = 'Ask Slashdot'

if (title.indexOf(subject) < 0) {
   IfNotifications.sendNotification.skip("Not an 'Ask Slashdot' article")
}

// ================================================================================

// Applet ID: ahfixuEe-keep-track-of-stories-about-uber-on-evernote
var title = Trigger.EntryTitle
var keyword1 = 'Uber'


if (title.indexOf(keyword1) < 0) {
  Evernote.appendToNote.skip("Not related to Uber")
}

// ================================================================================

// Applet ID: sdnNUViS-every-sunday-tweet-something-beautiful-from-nasa
if (Meta.currentUserTime.isoWeekday() != 7) {
  Twitter.postNewTweetWithImage.skip("Only tweet on Sunday")
}

// ================================================================================

// Applet ID: PftaSrk3-turn-on-lights-and-insight-lamps-when-gloomy
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay > 18 || timeOfDay < 8) {
  WemoInsightSwitch.attributeInsightOnDiscrete.skip()
  WemoLighting.groupLedTurnOn.skip()
  WemoLighting.groupLedBrightnessChange.skip()
  WemoSwitch.attributeSocketOnDiscrete.skip()
 }

// ================================================================================

// Applet ID: tyKgj4qF-get-a-notification-when-there-s-a-cta-red-line-alert-during-the-morning-commute
var Day = Meta.currentUserTime.day()
var Hour = Meta.currentUserTime.hour()

if (Day == 6 || Day ==7) {
  IfNotifications.sendNotification.skip("Not a weekday")
}

if (Hour < 7 || Hour > 9) {
  IfNotifications.sendNotification.skip("Not commuting hours")
}

// ================================================================================

// Applet ID: ShJ3K8RS-get-an-sms-when-there-s-a-blue-line-alert-during-the-morning-cta-commute
var Day = Meta.currentUserTime.day()
var Hour = Meta.currentUserTime.hour()

if (Day == 6 || Day ==7) {
  Sms.sendMeText.skip("Not a weekday")
}

if (Hour < 7 || Hour > 9) {
  Sms.sendMeText.skip("Not commute hours")
}

// ================================================================================

// Applet ID: nk9pB64g-keep-up-with-a-user-s-tweets
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay >= 22 || timeOfDay < 8 ) {
 IfNotifications.sendNotification.skip("Too late")
} else {
 Pocket.readItLater.skip("I already know")
 }

// ================================================================================

// Applet ID: ChuwscZC-hour-logger-for-freelancers
var timeOfDay = Meta.currentUserTime.hour()
var currentDay = Meta.currentUserTime.day()

if (timeOfDay >= 20 || timeOfDay < 8 ||currentDay == 6 ||currentDay == 7 ) {
  // Skip sending me a push notification
  GoogleSheets.appendToGoogleSpreadsheet.skip()
} else {
  // Do nothing
}

// ================================================================================

// Applet ID: ySFimKWH-save-tweets-to-dayone-journal
DayOne.createJournalEntry.setTags(Twitter.newTweetByYou.UserName
)

// ================================================================================

// Applet ID: kQ625pqY-get-an-email-digest-everyday-at-a-set-time
EmailDigest.sendDailyEmail.setTitle(Feed.newFeedItem.FeedTitle
)

var timeOfDay = Meta.currentUserTime.hour() 

if( timeOfDay > 22  || timeOfDay < 6){ 

}
else{
EmailDigest.sendDailyEmail.skip()
}

// ================================================================================

// Applet ID: w5gVfh6t-get-an-email-digest-everyday-at-a-set-time-of-an-twitter-user
var timeOfDay = Meta.currentUserTime.hour() 

if( timeOfDay > 22  || timeOfDay < 6){ 

}
else{
EmailDigest.sendDailyEmail.skip()
}

// ================================================================================

// Applet ID: suazHYBc-work-day-entry-the-company-area
var d = Meta.triggerTime.day();
var h = Meta.triggerTime.hour();
if(d==6 || d==0 || h > 10){ //不在工作日还有晚于10点就放弃
  Twitter.postNewTweetWithImage.skip();
}

// ================================================================================

// Applet ID: ufi6t8Px-leave-company-after-work
var d = Meta.triggerTime.day();
var h = Meta.triggerTime.hour();
if(d==6 || d==0 || h < 17){
  Twitter.postNewTweetWithImage.skip();
}

// ================================================================================

// Applet ID: wKmEwvs5-can-i-ride-my-bike-for-commuting
var dayNo = moment(new Date()).isoWeekday()
var conditions = String(Weather.currentWeatherAtTime.TodaysCondition)
var temp = +Weather.currentWeatherAtTime.CurrentTempCelsius

if(dayNo < 6) {
  if(conditions.search("^(Rain|Light Rain|Heavy Rain|Showers|Thundershowers|Thunderstorm|Snow)") === -1) {
    if(temp > 10) {
      Todoist.createTask.setNote("You can expect " + Weather.currentWeatherAtTime.TodaysCondition + " and a low of "+ Weather.currentWeatherAtTime.LowTempCelsius + "°C and a high of " + Weather.currentWeatherAtTime.HighTempCelsius + "°C Check it here: " + Weather.currentWeatherAtTime.ForecastUrl)
      Todoist.createTask.setDueDate("today 7am")
    } else {
      Todoist.createTask.skip("It's cold outside :(")
    }
  } else {
    Todoist.createTask.skip("It's raining today :(")
  }
} else {
  Todoist.createTask.skip("It's the weekend!")
}

// ================================================================================

// Applet ID: Q5k3nHxG-remind-yourself-of-things-you-d-like-to-learn-more-about
var searchText = DoNote.doNoteNewCommandCommon.NoteText.replace(/ /g,"+");

IosReadingList.createReadingListItem.setUrl('https://www.google.com/search?site=&source=hp&q='+searchText);

EmailDigest.sendDailyEmail.setUrl('https://www.google.com/search?site=&source=hp&q='+searchText);

// ================================================================================

// Applet ID: PLnZbtfz-automatically-disarm-blink-system
var timeOfDay = Meta.triggerTime.hour();

if (timeOfDay > 21 || timeOfDay < 6) {
  Blink.networkDisarm.skip("Blink schedule in effect.  Auto disarm skipped.");
}

// ================================================================================

// Applet ID: xbETJvRq-automatically-disarm-blink-system
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 22 || timeOfDay < 6) {
  Blink.networkDisarm.skip("Blink schedule in effect.  Auto disarm skipped.");
}

// ================================================================================

// Applet ID: hME5asP3-real-life-flux
const hour     = Meta.currentUserTime.hour()
const colorKey = hour.toString()

const colors: {[key:string]:string} = {
  "17":"#FDEFDC",
  "18":"#FEEED8",
  "19":"#FEE9D2",
  "20":"#FDE3C6",
  "21":"#FEE2C2",
  "22":"#FEDCB8"
}

if (hour < 17) {
  Lifx.color.skip("Too early")
} else if (hour < 22)  {
  Lifx.color.setAdvancedOptions(
    `color: ${colors[colorKey]}; brightness: 1; duration: 12`
  )
} else {
  Lifx.color.skip("Too late")
}

// ================================================================================

// Applet ID: aqjyn9up-light-up-the-house-on-entrance-but-only-if-you-re-home-at-a-decent-hour
var hour = Meta.currentUserTime.hour()

if (hour < 18) {
  Hue.turnOnAllHue.skip()
} 

if (hour > 23) {
  Hue.turnOnAllHue.skip()
}

// ================================================================================

// Applet ID: mp7q9kRi-send-someone-an-email-when-you-leave-work-after-5pm
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay <= 17) {
  // Skip sending me a push notification
  Gmail.sendAnEmail.skip('outside departure hours')
}

// ================================================================================

// Applet ID: FkKy42Qv-get-a-notification-if-it-is-rainy-outside
if(Weather.currentWeatherAtTime.TodaysCondition.toLowerCase().indexOf("rain") == -1 && Weather.currentWeatherAtTime.TodaysCondition.toLowerCase().indexOf("thunderstorm") == -1 && Weather.currentWeatherAtTime.TodaysCondition.toLowerCase().indexOf("drizzle") == -1 && Weather.currentWeatherAtTime.TodaysCondition.toLowerCase().indexOf("snow") == -1 && Weather.currentWeatherAtTime.TodaysCondition.toLowerCase().indexOf("hail") == -1)
{
  IfNotifications.sendNotification.skip("Weather condition is " + Weather.currentWeatherAtTime.TodaysCondition);
}

// ================================================================================

// Applet ID: ZxKYZUfM-flash-wemo-light-on-arlo-motion
var hour     = Meta.currentUserTime.hour()
if (hour < 19) {
  WemoLightSwitch.attributeLsToggleDiscrete.skip()
  WemoLightSwitch.attributeLsOffOnDiscrete.skip()
}

// ================================================================================

// Applet ID: QEycDSvi-pinterest-to-facebook-page
var str = Feed.newFeedItem.EntryImageUrl
str = str.replace(/236x/g,'564x');
FacebookPages.createPhotoPage.setPhotoUrl(str)
var head = Feed.newFeedItem.EntryContent.substring(Feed.newFeedItem.EntryContent.indexOf("</a>")+1)
head = head.replace(/'&#39;'/g,'i')

// ================================================================================

// Applet ID: anC4waW5-new-followers-to-slack
var followers = Twitter.newFollower.FollowerCount

if (Number(followers) < 3000)
{
  Slack.postToChannel.skip()
}

// ================================================================================

// Applet ID: DavDR4kT-thank-you-for-the-like
Twitter.newTweetByYou.UserName

// ================================================================================

// Applet ID: jTHVAxUh-turn-on-hue-lights-when-arlo-motion-detected-between-9pm-and-6am
var timeOfDay = Meta.currentUserTime.hour()
if (timeOfDay >= 21 || timeOfDay < 6 ) {
  // Will Continue as Normal
} else {
  // Skip setting scene
  Hue.turnOnAllHue.skip()
}

// ================================================================================

// Applet ID: dSv7mk2w-need-an-umbrella
var weather;
var dayoftheweek
dayoftheweek = Meta.currentUserTime.weekday();
weather = Weather.currentWeatherAtTime.TodaysCondition;



if(dayoftheweek == true){
  if ( weather != "Snow" || "Rain"){Hue.setColorAllHue.skip()}
}

// ================================================================================

// Applet ID: SMzB53RA-get-a-notification-when-there-s-a-service-alert-on-the-rapid-ride-c-line-during-the-morning-commute
var Hour = Meta.currentUserTime.hour()

if (Hour < 7 || Hour > 10) {
  IfNotifications.sendNotification.skip("Not during the morning commute")
}

// ================================================================================

// Applet ID: qd5PTAzN-get-an-email-when-there-s-a-service-alert-on-rapid-ride-a-line-during-commute-hours
var Hour = Meta.currentUserTime.hour()

// Skip outside of 7-10am and 5-7pm
if (Hour <7 || (Hour > 10 && Hour < 17) || Hour > 19) {
  Email.sendMeEmail.skip("Outside of commuting hours")
}

// ================================================================================

// Applet ID: Tp9wtuAE-get-an-sms-when-there-s-a-service-alert-on-rapid-ride-b-line-during-commute-hours
var Hour = Meta.currentUserTime.hour()

// Skip outside of 7-10am and 5-7pm
if (Hour <7 || (Hour > 10 && Hour < 17) || Hour > 19) {
  Sms.sendMeText.skip("Outside of commuting hours")
}

// ================================================================================

// Applet ID: WQBK3izr-let-your-team-know-when-there-s-a-service-alert-on-rapid-ride-d-line-during-your-morning-commute
var Hour = Meta.currentUserTime.hour()

// Skip outside of 7-10am and 5-7pm
if (Hour < 7 || Hour > 10) {
  Slack.postToChannel.skip("Outside of commuting hours")
}

// ================================================================================

// Applet ID: E5TxmcV3-let-the-team-know-when-there-s-a-significant-disruption-to-king-county-metro-service-in-the-morning
var Hour = Meta.currentUserTime.hour()

// Skip outside of 7-10am
if (Hour < 7 || Hour > 10) {
  Slack.postToChannel.skip("Outside of commuting hours")
}

// ================================================================================

// Applet ID: bCGjmtSx-get-a-notification-when-there-s-a-service-alert-on-rapid-ride-e-line-during-commute-hours
var Hour = Meta.currentUserTime.hour()

// Skip outside of 7-10am and 5-7pm
if (Hour <7 || (Hour > 10 && Hour < 17) || Hour > 19) {
  IfNotifications.sendNotification.skip("Outside of commuting hours")
}

// ================================================================================

// Applet ID: cQs8DhKU-get-an-email-when-there-s-a-dart-rider-alert-affecting-your-commute
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

// Skip outside of 7-10am and 5-7pm
if (Hour <7 || (Hour > 10 && Hour < 17) || Hour > 19) {
  Email.sendMeEmail.skip("Outside of commuting hours")
}

// Skip on weekend
if (Day == 6 || Day == 7) {
  Email.sendMeEmail.skip("Not a weekday")
}

// ================================================================================

// Applet ID: aC32BSqu-notify-the-team-when-there-s-a-dart-delay-during-the-morning-commute
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

// Skip outside of 7-10am and 5-7pm
if (Hour < 7 || Hour > 10) {
  Slack.postToChannel.skip("Outside of commuting hours")
}

// Skip on weekends
if (Day == 6 || Day == 7) {
  Slack.postToChannel.skip("Not a weekday")
}

// ================================================================================

// Applet ID: RrxGMKEh-send-an-email-when-there-s-a-dart-delay-on-the-commute-home
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

// Skip outside of 5-7pm
if (Hour < 17 || Hour > 19) {
  Gmail.sendAnEmail.skip("Outside of commuting hours")
}

// Skip on weekends
if (Day == 6 || Day == 7) {
  Gmail.sendAnEmail.skip("Not a weekday")
}

// ================================================================================

// Applet ID: PgjahBXF-get-a-telegram-message-when-there-s-a-dart-service-alert-during-commuting-hours
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

// Skip outside of 7-10am and 5-7pm
if (Hour <7 || (Hour > 10 && Hour < 17) || Hour > 19) {
  Telegram.sendMessage.skip("Outside of commuting hours")
}

// Skip on weekends
if (Day == 6 || Day == 7) {
  Telegram.sendMessage.skip("Not a weekday")
}

// ================================================================================

// Applet ID: r5dkGyMh-get-a-notification-when-there-s-a-dart-rider-alert-during-your-weekday-commute
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

// Skip outside of 7-10am and 5-7pm
if (Hour <7 || (Hour > 10 && Hour < 17) || Hour > 19) {
  IfNotifications.sendNotification.skip("Outside of commuting hours")
}

// Skip on weekends
if (Day == 6 || Day == 7) {
  IfNotifications.sendNotification.skip("Not a weekday")
}

// ================================================================================

// Applet ID: tLgT4fiF-send-an-email-when-there-s-an-orange-line-alert-for-the-cta-during-weekday-commute-hours
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

// Skip outside of 5-7pm
if (Hour < 17 || Hour > 19) {
  Gmail.sendAnEmail.skip("Outside of evening commuting hours")
}

// Skip on weekends
if (Day == 6 || Day == 7) {
  Gmail.sendAnEmail.skip("Not a weekday")
}

// ================================================================================

// Applet ID: CrxshJV6-post-to-slack-when-delays-affect-your-morning-commute-on-the-cta-pink-line
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

// Skip outside of 7-10am
if (Hour <7 || Hour > 10) {
  Slack.postToChannel.skip("Outside of morning commuting hours")
}

// Skip on weekends
if (Day == 6 || Day == 7) {
  Slack.postToChannel.skip("Not a weekday")
}

// ================================================================================

// Applet ID: xUKW2naZ-notify-my-wife-i-m-nearly-home-from-work
var hour     = Meta.triggerTime.hour()

if (hour < 16 || hour > 18) {
  Lifx.breathe.skip()
}

// ================================================================================

// Applet ID: tVwFXdGg-hmmmmmmmm
// Hue.setColorFromImageAllHue.setImageUrl("http://localhost:8000/DScompbg.jpg")

// ================================================================================

// Applet ID: ixfXDbRu-quickly-log-your-sleep
var values = DoNote.doNoteNewCommandCommon.NoteText.split(" ", 2)
if (values.length > 1) {
  IosHealth.logSleep.setAsleepAt(values[0])
  IosHealth.logSleep.setDateSleepEnded(values[1])
} else {
  IosHealth.logSleep.skip("Enter time feel asleep and time awoke, separated by a space")
}

// ================================================================================

// Applet ID: mwv78r2n-quickly-log-a-meal-with-a-note-widget
var values = DoNote.doNoteNewCommandCommon.NoteText.split(",", 2)
if (values.length > 1) {
  IosHealth.logCaloriesConsumed.setFoodDescription(values[0])
  IosHealth.logCaloriesConsumed.setNumberOfCalories(values[1])
} else if (values.length > 0) {
  IosHealth.logCaloriesConsumed.setNumberOfCalories(values[0])
} else {
  IosHealth.logCaloriesConsumed.skip("No data provided")
}

// ================================================================================

// Applet ID: Es6UBdxg-coming-home
if(Meta.triggerTime.hour() < 16) {
  AndroidMessages.sendAMessage.skip()
}

// ================================================================================

// Applet ID: xtaqZz6p-chronicle-your-saved-spotify-songs
Spotify.addATrackToAPlaylist.setPlaylist(Meta.triggerTime.format('MMMM YYYY'))

// ================================================================================

// Applet ID: DGQXVPhZ-send-a-telegram-message-when-i-leave-work-after-5pm
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay <= 17) {
  // Skip sending notification if before 5pm
  Telegram.sendMessage.skip('outside departure hours')
}

// ================================================================================

// Applet ID: ssr28qMf-get-an-email-if-there-s-a-nj-transit-advisory-affecting-your-bus-commute
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

if (Day == 6 || Day == 7) {
  Email.sendMeEmail.skip("Not a weekday")
}

else if (Hour < 7 || (Hour > 9 && Hour < 5) || Hour > 19) {
  Email.sendMeEmail.skip("Not commuting hours")
}

// ================================================================================

// Applet ID: NPUJWpta-slack-the-team-when-a-nj-transit-advisory-is-affecting-your-morning-light-rail-commute
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

if (Day==6 || Day==7) {
  Slack.postToChannel.skip("Not a weekday")
}

else if (Hour < 7 || Hour > 9) {
  Slack.postToChannel.skip("Not morning commute hours")
}

// ================================================================================

// Applet ID: UMq6ryuD-get-notified-when-a-nj-transit-advisory-affects-your-bus-commute
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

if (Day==6 || Day==7) {
  IfNotifications.sendNotification.skip("Not a weekday")
}

else if (Hour < 7 || (Hour > 9 && Hour < 5) || Hour > 19) {
  IfNotifications.sendNotification.skip("Not commuting hours")
}

// ================================================================================

// Applet ID: wANnHVu5-get-an-sms-when-a-nj-transit-bus-advisory-affects-your-commute
var Hour = Meta.currentUserTime.hour()
var Day = Meta.currentUserTime.day()

if (Day==6 || Day==7) {
  Sms.sendMeText.skip("Not a weekday")
}

else if (Hour < 7 || (Hour > 9 && Hour < 5) || Hour > 19) {
  Sms.sendMeText.skip("Not commuting hours")
}

// ================================================================================

// Applet ID: i7EFXvM6-keep-up-with-a-user-s-tweets
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay >= 20 || timeOfDay < 8 ) {
  // Skip sending me a push notification
  IfNotifications.sendNotification.skip("Too late")
} else {
}

// ================================================================================

// Applet ID: aM8uWA9q-turn-on-hue-lights-when-new-ring-detected-after-10pm
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay <= 22 || timeOfDay > 8 ) {
  // Skip Lights off during the day
  Hue.turnOnAllHue.skip()
}

// ================================================================================

// Applet ID: AAc7g5Cw-turn-on-wemo-light-switch-when-ring-detects-motion-and-it-s-in-the-evening
if(Meta.currentUserTime.hour()<=20 || Meta.currentUserTime.hour()>=7){
  WemoLightSwitch.attributeLsOnDiscrete.skip()
}

// ================================================================================

// Applet ID: vGx3q6HN-on-my-way-home
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay < 16 || timeOfDay > 19) {
 AndroidMessages.sendAMessage.skip("Outside the time window") ;
}

// ================================================================================

// Applet ID: z539c8hY-send-a-text-when-leaving-work-after-5pm
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay < 17) {
  AndroidMessages.sendAMessage.skip("It's too early to be going home");
}

// ================================================================================

// Applet ID: mEDJ7fz2-retweet-mastodon-toots
if(Feed.newFeedItem.EntryContent.length > 259 || Feed.newFeedItem.EntryTitle.substring(0,13) != "New status by"  ||Feed.newFeedItem.EntryContent.charAt(0) == "@" )  {Twitter.postNewTweet.skip()}
  else {Twitter.postNewTweet.setTweet(Feed.newFeedItem.EntryContent) + "#RepostedFromMastodon" }

// ================================================================================

// Applet ID: Rm3rkiVX-facebook-post
Facebook.newStatusMessageByYou.From
Facebook.newStatusMessageByYou.Message
Facebook.newStatusMessageByYou.UpdatedAt

// ================================================================================

// Applet ID: URQed5ij-race-for-the-galaxy-search
if (Twitter.newTweetFromSearch.UserName == "tduringer")
{
   Email.sendMeEmail.skip();
}
   
if (Twitter.newTweetFromSearch.UserName == "temple_gates")
{
   Email.sendMeEmail.skip();
}

// ================================================================================

// Applet ID: HaLPjmCQ-super-nintendo-classic-in-stock-alerts
if (Twitter.newTweetByUser.Text.indexOf("SNES") < 0
  && Twitter.newTweetByUser.Text.indexOf("Super NES") < 0
  && Twitter.newTweetByUser.Text.indexOf("Super Nintendo") < 0) {
    IfNotifications.sendNotification.skip()
}

// ================================================================================

// Applet ID: jfrpViLW-inspirobot-wallpaper
var pathMin : number = 4;
var pathMax : number = 49;
var path : number = (Math.random() * (pathMax - pathMin + 1)) | 0;
var paddedPath : string = path.toFixed(0);
while (paddedPath.length < 3) {
  paddedPath = '0' + paddedPath;
}

var maxId : number = 9999;
var id : number = (Math.random() * (maxId + 1)) | 0;

var requestPath : string = 'http://generated.inspirobot.me/' + paddedPath + '/aXm' + id + 'xjU.jpg';

AndroidDevice.setWallpaper.setPhotoUrl(requestPath);

// ================================================================================

// Applet ID: iWnd6yQB-if-new-youtube-video-like-then-post-with-image-on-wordpress
Meta.currentUserTime

// ================================================================================

// Applet ID: EBQKasMP-get-called-when-arlo-detects-motion-between-9pm-and-6am
var hour = Meta.currentUserTime.hour() 

if (hour >= 6 && hour < 21) { Woopla.ttsCall.skip("No calls during daytime.") }

// ================================================================================

// Applet ID: xrdyz95v-get-a-notification-if-there-s-breaking-news-about-the-bay-area
if (
Trigger.EntryTitle.indexOf("SF") < 0 &&
 Trigger.EntryTitle.indexOf("Oakland") < 0 &&
 Trigger.EntryTitle.indexOf("San Francisco") < 0 &&
 Trigger.EntryTitle.indexOf("Bay") < 0
) {
  IfNotifications.sendNotification.skip("Not about the Bay Area")
}

// ================================================================================

// Applet ID: TmMKYc3N-send-india-news-during-day-time-only
var hour     = Meta.currentUserTime.hour()
if (hour < 7 || hour > 20) {
  IfNotifications.sendNotification.skip()
}

// ================================================================================

// Applet ID: pEiGQH8Y-xkcd-feed
let input = Feed.newFeedItem.EntryContent
var anfang = input.indexOf("title=\"")+ 7
var ende = input.indexOf("\" alt=")
var beschreibung = input.slice(anfang,ende)
IfNotifications.sendNotification.setMessage(Feed.newFeedItem.EntryTitle + ": \n" + beschreibung)

// ================================================================================

// Applet ID: QxHysZRg-activate-a-powerview-shade-scene-when-the-temperature-changes-but-not-at-night
var hour = Meta.currentUserTime.hour() 

if (hour >= 8 && hour < 20) { ("Not nighttime") }

// ================================================================================

// Applet ID: k95dfq3y-only-set-wallpaper-from-reddit-between-8am-and-5pm
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 17 || timeOfDay < 8) {
  AndroidDevice.setWallpaper.skip();
}

// ================================================================================

// Applet ID: j6bmcWRG-test-insta-video-to-twitter-video-test
Instagram.anyNewVideoByYouInstagram.VideoSourceURL

// ================================================================================

// Applet ID: hryxtn49-youtube-subscription-to-todoist-as-protube-link
var url;

url=Youtube.newPublicVideoFromSubscriptions.Url
var ID;
  url = url.replace(/(>|<)/gi,'').split(/(vi\/|v=|\/v\/|youtu\.be\/|\/embed\/)/);
  if(url[2] !== undefined) {
    ID = url[2].split(/[^0-9a-z_\-]/i);
    ID = ID[0];
  }
  else {
    ID = url;
  }
  Todoist.createTask.setTaskContent("pt2://video/"+ID+" ("+Youtube.newPublicVideoFromSubscriptions.Title+")");

// ================================================================================

// Applet ID: ruJLf7Sg-breathe-the-hour
var hours = parseInt(Meta.currentUserTime.format('h'), 10);
if (hours > 12) {
    hours -= 12;
} else if (hours === 0) {
   hours = 12;
}
Lifx.breathe.setNumberOfBreaths(hours + "");

// ================================================================================

// Applet ID: XSmA8nzU-blink-the-hour
var hours = parseInt(Meta.currentUserTime.format('h'), 10);
if (hours > 12) {
    hours -= 12;
} else if (hours === 0) {
   hours = 12;
}
Lifx.blink.setNumberOfBlinks(hours + "");

// ================================================================================

// Applet ID: X8RtndDT-turn-wemo-switch-on-when-entering-area-at-certain-time
var timeOfDay = Meta.currentUserTime.hour()
if (timeOfDay >= 17 || timeOfDay < 7 ) {
// Will Continue as Normal
} else {
// Skip setting scene
WemoLightSwitch.attributeLsOnDiscrete.skip()
}

// ================================================================================

// Applet ID: vE6uxwML-blink-hue-if-motion-detected-on-arlo-between-1am-to-5am
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 1 || timeOfDay < 5) {
  Hue.blinkAllHue.skip()
}

// ================================================================================

// Applet ID: L5BRQXba-create-a-wordpress-post-when-you-save-a-feed-for-later
if (Feedly.newEntryMarkedSaveForLaterFeedly.ArticleCategories == "Business") {
  Wordpress.createPostWp.setCategories("Great Information");
} else {
  Wordpress.createPostWp.setTags("Wonder Information");
}

// ================================================================================

// Applet ID: d5tESuNV-get-an-email-when-a-new-file-modified-at-your-qnap-nas
Qnap.newFileInYourFolder.DeviceName
Qnap.newFileInYourFolder.FileURL
Qnap.newFileInYourFolder.FileName
Qnap.newFileInYourFolder.FileNameNoExt
Qnap.newFileInYourFolder.ModifiedDate
Meta.currentUserTime
Meta.triggerTime

// ================================================================================

// Applet ID: EVSz9Kv4-schedule-your-lifx-lights-to-turn-on-using-your-google-calendar
if (GoogleCalendar.anyEventStarts.Title != "Lights On")
{
  Lifx.turnOn.skip();
  GoogleCalendar.quickAddEvent.skip();
}

// ================================================================================

// Applet ID: DSjvkzW7-set-scene-if-it-s-going-to-rain-today
// Actually regexes.
var rainy_conditions = [ "Ice Crystals", 
                         "Ice Pellets",
                         "Spray",
                         "Mist",
                         "Showers",
                         "Thunderstorms",
                         "Drizzle",
                         "Rain",
                         "Hail",
                         "Unknown Precipitation" ];

var condition = Weather.currentWeatherAtTime.TodaysCondition;

function MatchesCurrentCondition(substring: string) {
  return condition.match(substring) != null;
}

if (!rainy_conditions.some(MatchesCurrentCondition)) {
  Hue.setScene.skip()
}

// ================================================================================

// Applet ID: ZVpEFG7a-log-receipts-in-evernote
DoCamera.doCameraNewPhoto.PublicPhotoURL
DoCamera.doCameraNewPhoto.ShareURL
DoCamera.doCameraNewPhoto.Latitude
DoCamera.doCameraNewPhoto.Longitude
DoCamera.doCameraNewPhoto.LocationMapImageURL
DoCamera.doCameraNewPhoto.OccurredAt

// ================================================================================

// Applet ID: vuLYRcVm-post-a-todoist-task-to-slack
if (Todoist.newTaskCreated.Priority == "Low")
  {
    Slack.postToChannel.skip("Because it has low importance.")
  }

// ================================================================================

// Applet ID: sGPivHCK-blink-one-hue-light-and-turn-on-another-if-motion-detected-on-arlo-between-1am-to-5am
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 1 || timeOfDay < 5) {
  Hue.blinkAllHue.skip()
}
if (timeOfDay > 1 || timeOfDay < 5) {
  Hue.turnOnAllHue.skip()
}

// ================================================================================

// Applet ID: VY3dhcj9-turn-on-living-room-lights-when-arriving-home
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 17 || timeOfDay < 7) {
  Yeelight.onOff.setOnOffOption("0");
} else {
  Yeelight.onOff.skip();
}

// ================================================================================

// Applet ID: f6hJvV7q-blink-light-arlo
var timeOfDay = Meta.currentUserTime.hour()
if (timeOfDay >= 21 || timeOfDay < 6 ) {
// Will Continue as Normal
} else {
// Skip setting scene
Hue.blinkAllHue.skip()
}

// ================================================================================

// Applet ID: CYGDKPsf-see-if-ryzen-or-1600-shows-up-in-a-title-of-a-new-post-in-r-hardwareswap
if(Reddit.newPostInSubreddit.Title.indexOf("1600") >= 0) {
   // give you a notification
}else{
  // don't send a notification
}
if(Reddit.newPostInSubreddit.Title.indexOf("Ryzen") >= 0) {
   // give you a notification
}else{
  // don't send a notification
}

// ================================================================================

// Applet ID: BEhFUXSq-arlo-camera-triggers-wemo-lights-on-after-22-00-6-00
var timeOfDay = Meta.currentUserTime.hour()

    if (timeOfDay >= 22 || timeOfDay < 6 ) {

    // Will Continue as Normal

    } else {

    // Skip setting scene

    WemoSwitch.attributeSocketOnDiscrete.skip()

    }

// ================================================================================

// Applet ID: pXH7QM9b-turn-off-lights-during-day-to-deal-with-power-outage
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay >= 21 || timeOfDay < 1 ) {
  Hue.turnOffAllHue.skip()
} else {
  if (timeOfDay==3 || timeOfDay==5 ||timeOfDay==7 || timeOfDay==9 || timeOfDay==11 || timeOfDay==13 || timeOfDay==15 || timeOfDay==17 ||
  timeOfDay==19  ) {
    Hue.turnOffAllHue.skip()
  }
  // continue
}

// ================================================================================

// Applet ID: yZHQBC5f-a-reminder-to-drink-water
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay >= 21 || timeOfDay < 8 || timeOfDay % 2 == 1) {
  // Skip sending me a push notification
  IfNotifications.sendNotification.skip("Too late")
}

// ================================================================================

// Applet ID: dKGN7eAW-ring-motion-controlled-hue-lights-at-night-only
var timeOfDay = Meta.currentUserTime.hour()
if (timeOfDay >= 20 || timeOfDay < 6 ) {}
else {
  Hue.turnOnAllHue.skip()
}

// ================================================================================

// Applet ID: NLGYrM79-dim-hue-lights-when-motion-detected-on-arlo-in-the-night
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 7 && timeOfDay < 19) {
  Hue.setBrightnessAllHue.skip()
}

// ================================================================================

// Applet ID: LwRzxnj2-if-motion-is-detected-and-it-s-after-6pm-or-before-7am-turn-on-lights
if (
  (Meta.currentUserTime.hour() > 7) &&
  (Meta.currentUserTime.hour() < 18)
  ) {
  Hue.turnOnAllHue.skip();
}

// ================================================================================

// Applet ID: KDJwbQ5z-twitter-to-reddit-post-minus-replies
if(Twitter.newTweetFromSearch.Text.search("Replying to") > 0) {
  Reddit.submitLinkReddit.skip();
}

// ================================================================================

// Applet ID: JZK7AeVb-marcar-carpeta-como-leida-cada-3-horas-todos
var hour = Meta.currentUserTime.hour()

if(hour != 0 && hour != 3 && hour != 6 && hour != 9 &&
hour != 12 && hour != 15 && hour != 18 && hour != 21){
  Inoreader.markFolderAsRead.skip()
}

// ================================================================================

// Applet ID: GPbqjpcy-marcar-carpeta-como-leida-cada-6-horas-todos
var hour = Meta.currentUserTime.hour()

if(hour != 0 && hour != 6 && hour != 12
&& hour != 18){
  Inoreader.markFolderAsRead.skip()
}

// ================================================================================

// Applet ID: qGFy2W9c-track-air-quality-from-airnow-in-a-google-spreadsheet
const content = Feed.newFeedItem.EntryContent;

const updateMinuteRegex =/Last Update:.+\d{2}:(\d{2}):\d{2}/;

const updateMinuteMatch = updateMinuteRegex.exec(content);

const updateMinute = Number(updateMinuteMatch[1]);

if (updateMinute <= 30) {
  const dateRegex = /(\d{2}\/\d{2}\/\d{2,4} \d{1,2}:\d{2} [AP]M \w+)/;

  const dateMatch = dateRegex.exec(content);

  const date = dateMatch[1];

  const aqiRegex = /([\w ]+) +- +(\d+) +AQI +- +(\w+)/;

  const aqiMatch = aqiRegex.exec(content);

  const aqiLevel = aqiMatch[1];
  const aqi = aqiMatch[2];
  const mainPollutant = aqiMatch[3];

  const row = `${ date } ||| ${ aqiLevel } ||| ${ aqi } ||| ${ mainPollutant }`;

  GoogleSheets.appendToGoogleSpreadsheet.setFormattedRow(row);
}
else {
  GoogleSheets.appendToGoogleSpreadsheet.skip();
}

// ================================================================================

// Applet ID: LAiqPC4f-work-receipts-to-dropbox-filename-fix
var photoOccurance = DoCamera.doCameraNewPhoto.OccurredAt;
var correctedFilename = photoOccurance.replace(":","_");
correctedFilename += ".jpg";

Dropbox.addFileFromUrl.setFilename(correctedFilename);

// ================================================================================

// Applet ID: kEMa7Ne9-r-listentothis
// Clean up the song title:
var title = Reddit.newTopPostInSubreddit.Title.trim()
title = title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'")

if (title.charAt(0) == '[' && title.indexOf("]") > 0) {
  title = title.slice(0, title.indexOf("]"))
}

title = title.split('[')[0].trim()

// Try double dash (official format), fallback to single dash:
var titleSplit = title.split("--")
if (titleSplit.length != 2) {
  titleSplit = title.split("-")
}

// Perform action:
if (titleSplit.length == 2) {

  var artistName = titleSplit[0].trim()
  var trackName = titleSplit[1].trim()
  Spotify.addATrackToAPlaylist.setSearchQuery(trackName)
  Spotify.addATrackToAPlaylist.setArtistName(artistName)

} else if (titleSplit.length > 2) {

  Spotify.addATrackToAPlaylist.setSearchQuery(title)

} else {

  Spotify.addATrackToAPlaylist.skip()
}

// ================================================================================

// Applet ID: npRHsyBn-record-air-quality-measurements-once-per-hour
if (Meta.triggerTime.minutes() >= 5) {
 GoogleSheets.appendToGoogleSpreadsheet.skip();
}

// ================================================================================

// Applet ID: TGwTqcy3-turn-on-my-lifx-lights-when-i-enter-an-area-only-after-8pm
var hour = Meta.currentUserTime.hour()

if (hour < 20) {
  Lifx.turnOn.skip()
}

// ================================================================================

// Applet ID: Pk5NDy47-hourly-ifttt-time-to-harmony-command
var START_TIME = 20;
var END_TIME = 6;

var hourOfDay = Meta.currentUserTime.hour();


if (hourOfDay <= START_TIME && hourOfDay >= END_TIME){
 Harmony.startActivity.skip();
}

// ================================================================================

// Applet ID: cY5pPHng-set-a-hue-scene-when-you-arrive-home-at-night
var timeOfDay = Meta.currentUserTime.hour()
if (timeOfDay >= 18 || timeOfDay < 6 ) {
// Will Continue as Normal
} else {
// Skip setting scene
Hue.setScene.skip()
}

// ================================================================================

// Applet ID: w8cqxu7y-babycannon-alerts
if (Twitter.newTweetByUser.Text.toUpperCase().lastIndexOf("BOOM", 0) != 0) {
  IfNotifications.sendNotification.skip()
}

// ================================================================================

// Applet ID: SN7wBgeT-tag-senses-movement-and-turns-on-hue-lights
var hour = Meta.currentUserTime.hour();


if (hour < 6) {
  Hue.turnOnAllHue.skip("Too early")  
} else {

}

// ================================================================================

// Applet ID: j3K7YwQh-post-daily-bible-verse-image-from-dailyverse-net-using-feed43-com-to-facebook-page
var cont=Feed.newFeedItem.EntryContent;
var newcont = cont.replace('<sub><i>-- Delivered by <a href="http://feed43.com/">Feed43</a> service</i></sub>',' ' );
FacebookPages.createPhotoPage.setMessage(newcont);

// ================================================================================

// Applet ID: A3ResfqP-send-new-google-calendar-events-to-remember-the-milk
GoogleCalendar.quickAddEvent.skip();

// ================================================================================

// Applet ID: Rsv6TcZx-set-my-aquanta-mode-to-my-ecobee-mode
var EventType = Ecobee.motionDetected.EventType.toLowerCase()
if (EventType.indexOf("away") != -1) {
  Aquanta.cancelAway.skip()
} else if (EventType.indexOf("home") != -1) {
  Aquanta.away.skip()
}

// ================================================================================

// Applet ID: N97w3XQM-switch-my-aquanta-to-away-when-more-than-__-kwh-of-energy-is-used-in-a-day
Aquanta.away.setEnd(String(23 - Meta.currentUserTime.hour()) + " hours")

// ================================================================================

// Applet ID: Z4LfuEYg-alert-bitcoincash-price-change-10-in-past-24-hours
function filter () {
  const coinLabel = "#bitcoincash #bch Price: $";
  const prefix = " 24hChg: ";
  const suffix = "% 24Vol";
  let start = Twitter.newTweetByUser.Text.indexOf(prefix);
  let end = Twitter.newTweetByUser.Text.indexOf(suffix);

  // verify that this is properly formatted price email
  if (Twitter.newTweetByUser.Text.indexOf(coinLabel)!=0
      || start < 0
      || end < 0) {
        Email.sendMeEmail.skip();
        return;
  }

  // Verify that absolute value of change is > 10%
  start += prefix.length;
  let change = Twitter.newTweetByUser.Text.substr (start, end-start);
  if (Math.abs(parseFloat(change))<10.0) {
    Email.sendMeEmail.skip();
    return;
  }
}
// run the filter function
filter ();

// ================================================================================

// Applet ID: NYSLvpe2-alert-bitcoin-price-change-10-in-past-24-hours
function filter () {
  const coinLabel = "#bitcoin #btc Price: $";
  const prefix = " 24hChg: ";
  const suffix = "% 24Vol";
  let start = Twitter.newTweetByUser.Text.indexOf(prefix);
  let end = Twitter.newTweetByUser.Text.indexOf(suffix);

  // verify that this is properly formatted price email
  if (Twitter.newTweetByUser.Text.indexOf(coinLabel)!=0
      || start < 0
      || end < 0) {
      Email.sendMeEmail.skip();
      return;
  }

  // Verify that absolute value of change is > 10%
  start += prefix.length;
  let change = Twitter.newTweetByUser.Text.substr (start, end-start);
  if (Math.abs(parseFloat(change))<10.0) {
    Email.sendMeEmail.skip();
    return;
  }
}

// run the filter function
filter ();

// ================================================================================

// Applet ID: B2adjK9S-automatically-set-phone-to-vibrate-after-calendar-event-event-with-silent-has-ended
var title = GoogleCalendar.anyEventEnds.Title;
if (title.search("#silent") != -1) {
  AndroidDevice.muteDevice.setVibrate("true")
}

// ================================================================================

// Applet ID: bfk5YGes-tp-link-smart-device-on-when-arriving-between-8-p-m-and-6-a-m
var timeOfDay = Meta.currentUserTime.hour()
if (timeOfDay >= 20 || timeOfDay < 6 ) {
// Will Continue as Normal
} else {
// Skip setting scene
Kasa.turnOn.skip()
}

// ================================================================================

// Applet ID: M8uPXnxY-tp-link-smart-device-off-when-leaving-between-6-a-m-and-3-p-m
var timeOfDay = Meta.currentUserTime.hour()
if (timeOfDay >= 6 || timeOfDay < 15 ) {
// Will Continue as Normal
} else {
// Skip setting scene
Kasa.turnOff.skip()
}

// ================================================================================

// Applet ID: uiEdFNvU-alarme-arlo
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 22 || timeOfDay < 8) {
  
} else {
  VoipCalls.callMyDevice.skip();
}

// ================================================================================

// Applet ID: HuxBS8yf-liked-youtube-video-url-to-a-file-in-google-drive
Youtube.newLikedVideo.Url

// ================================================================================

// Applet ID: Eh5fA9bN-trigger-kasa-when-scout-alarm-is-triggered-at-night
var tt = Meta.triggerTime;
var now = moment();
var tomorrow = now.add(1,'days');

if (!tt.isBetween(now.hour(18), tomorrow.hour(5))) {
  Kasa.turnOn.skip();
}

// ================================================================================

// Applet ID: SvtARTan-get-an-hourly-notification-to-drink-during-work-days-hours
var timeOfDay = Meta.currentUserTime.hour()
var dayOfWeek = Meta.currentUserTime.isoWeekday()

// Work Days
if (dayOfWeek > 5 ) {
  // Skip sending notification
  IfNotifications.sendNotification.skip()
  }

// Work Hours 9am to 5pm
if (timeOfDay >= 17 || timeOfDay < 9) {
  // Skip sending notification
  IfNotifications.sendNotification.skip()
  }

// ================================================================================

// Applet ID: fnsxfv6Q-remote-music
AndroidDevice.playSong.setQuery(AndroidMessages.receivedAMessageMatchingSearch.Text.substr(10));

// ================================================================================

// Applet ID: ct5zVW2T-sms-spouse-just-left-office
var hour     = Meta.triggerTime.hour()
if (hour < 16) {
    AndroidMessages.sendAMessage.skip("Too early")
} else if (hour < 19)  {
    AndroidMessages.sendAMessage
} else {
  AndroidMessages.sendAMessage.skip("Too late")}

// ================================================================================

// Applet ID: P6uBrLGY-alert-litecoin-price-change-10-in-past-24-hours
function filter () {
  const coinLabel = "#litecoin #ltc Price: $";
  const prefix = " 24hChg: ";
  const suffix = "% 24Vol";
  let start = Twitter.newTweetByUser.Text.indexOf(prefix);
  let end = Twitter.newTweetByUser.Text.indexOf(suffix);

  // verify that this is properly formatted price email
  if (Twitter.newTweetByUser.Text.indexOf(coinLabel)!=0
      || start < 0
      || end < 0) {
        Email.sendMeEmail.skip();
        return;
  }

  // Verify that absolute value of change is > 10%
  start += prefix.length;
  let change = Twitter.newTweetByUser.Text.substr (start, end-start);
  if (Math.abs(parseFloat(change))<10.0) {
    Email.sendMeEmail.skip();
    return;
  }
}
// run the filter function
filter ();

// ================================================================================

// Applet ID: CXmWiNfQ-ring-doorbell-motion-event-changes-hue-scene-at-night-only
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 5 && timeOfDay < 20) {
  Hue.setScene.skip("Day motion; lights skipped");
}

// ================================================================================

// Applet ID: TgHiwNWy-add-a-row-to-a-spreadsheet-using-telegram-message
GoogleSheets.appendToGoogleSpreadsheet.setFormattedRow(Telegram.newPmTextFilter.TriggeredAt+'|||'+Telegram.newPmTextFilter.Text.replace(/,/g,"|||"));

// ================================================================================

// Applet ID: NQMxDhYT-get-regular-notifications-on-the-air-quality-in-fremont-ca
const content = Feed.newFeedItem.EntryContent

IfNotifications.sendNotification.setMessage(
  content
   // Remove HTML tags :seenoevil:
   .replace(/\<[^\>]+\>/mg, "")
   // Extract just the air quality part
   .match(/Current Air Quality:[\s\S]*(?=Agency:)/m)[0]
   // Strip extra whitespace
   .trim()
   // Separate parts with commas
   .replace(/\s\s+/mg, ", ")
)

// ================================================================================

// Applet ID: sk9sp3Cr-keep-up-with-a-user-s-tweets
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay >= 22 || timeOfDay < 8 ) {
  // Skip sending me a push notification
  IfNotifications.sendNotification.skip("Too late")
} else {
  // Skip saving the article to Feedly
  Feedly.createNewEntryFeedly.skip("I already know")
}

// ================================================================================

// Applet ID: GjdsAVk9-geolocation-set-temp-adjustment-time-dependant
var timeOfDay = Meta.currentUserTime.hour()
if (timeOfDay <6 || timeOfDay >= 22) {
    Heatmiser.setTemp.skip();
}

// ================================================================================

// Applet ID: FTkfDhXZ-tweet-all-new-instagram-posts-with-a-proper-twitter-preview-card-by-rockpigeon-me
let insta_url = Instagram.anyNewPhotoByYou.Url;
let rock_url = insta_url.replace(/(www.|)instagram.com/i, "rockpigeon.me");

let text = Instagram.anyNewPhotoByYou.Caption;

Twitter.postNewTweet.setTweet(
  `${text}\n${rock_url}`
)

// ================================================================================

// Applet ID: aX58zbKE-tweet-rockpme-tagged-instagram-posts-with-a-proper-twitter-preview-card-by-rockpigeon-me
let insta_url = Instagram.newPhotoByYouTagged.Url;
let rock_url = insta_url.replace(/(www.|)instagram.com/i, "rockpigeon.me");

let text = Instagram.newPhotoByYouTagged.Caption;

Twitter.postNewTweet.setTweet(
  `${text}\n${rock_url}`
);

// ================================================================================

// Applet ID: pNjQia2M-line
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay < 17 || timeOfDay > 21) {
  Line.sendMessage.skip();
}

// ================================================================================

// Applet ID: UmLPNuWy-
var n = Math.floor((Meta.triggerTime.date() - 1) / 7) + 1;

if(n != 2 && n != 4){
  Line.sendMessage.skip();
}

// ================================================================================

// Applet ID: MG6EWqYV-turn-wemo-dimmer-on-at-night-only-when-ring-detects-motion
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay >= 7 && timeOfDay <= 20) {
  WemoDimmer.attributeDimmerOnDiscrete.skip();
}

// ================================================================================

// Applet ID: AjJaeyWG-tornado-watch-phone-call-and-email-gives-you-the-time-you-need-to-be-prepared
var msg  = Feed.newFeedItemMatches.EntryAuthor
var position = msg.indexOf(".NEW.");
// check if a NEW warning
if (position < 0)
{
  // does not contain a new vtec
   PhoneCall.callMyPhone.skip();
   Email.sendMeEmail.skip();
}
// check if tornado watch
position = msg.indexOf(".TO.A");
if (position < 0)
{
  // not tornado, skip position
  PhoneCall.callMyPhone.skip();
  Email.sendMeEmail.skip();
  
}

// ================================================================================

// Applet ID: NyWx5HVF-1-3-google
let time=moment(AndroidPhone.receiveAPhoneCall.OccurredAt,'MMMM DD YYYY hh:mmA','en');
let EndTime=time.add(AndroidPhone.receiveAPhoneCall.CallLength,'s').format('YYYY-MM-DD HH:mm');
GoogleCalendar.addDetailedEvent.setEndTime(EndTime);
let StartTime=time.format('YYYY-MM-DD HH:mm');
GoogleCalendar.addDetailedEvent.setDescription(
`来电号码：${AndroidPhone.receiveAPhoneCall.ContactName} ${AndroidPhone.receiveAPhoneCall.FromNumber}
通话时间：${AndroidPhone.receiveAPhoneCall.CallLength} 秒
来电时间：${StartTime}`);

// ================================================================================

// Applet ID: dLqFB2EU-lifx-lights-on-with-weather-temperature-colour
//Specify variable and change string variable into a number
var HighTempCelsius = Number(Weather.currentWeatherAtTime.HighTempCelsius)

//purple is equal to or above 40C
if (HighTempCelsius >=40)  {
  Lifx.turnOn.setAdvancedOptions("color: purple")

//red is equal to or above 30C
} else if (HighTempCelsius >=30) {
  Lifx.turnOn.setAdvancedOptions("color: red")

//yellow is equal to or above 20C
} else if (HighTempCelsius >=20) {
  Lifx.turnOn.setAdvancedOptions("color: yellow")

//green is equal to or above 10C
} else if (HighTempCelsius >=10) {
  Lifx.turnOn.setAdvancedOptions("color:green")

//blue is equal to or above 3C
} else if (HighTempCelsius >=3) {
  Lifx.turnOn.setAdvancedOptions("color: blue")

//cyan is equal to or less than 2C
} else if (HighTempCelsius <=2) {
  Lifx.turnOn.setAdvancedOptions("color: cyan")
}

// ================================================================================

// Applet ID: uxtiH2Xg-turn-smartlife-lights-on-when-you-unplug-your-android-phone-in-the-morning
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay < 7 || timeOfDay > 10) {
  Smartlife.turnOn.skip();
}

// ================================================================================

// Applet ID: xjFJqH82-nuovo-tv-show-su-tntvillage
var title = Feed.newFeedItem.EntryTitle;

if (title.match("American Horros Story")) {
  Telegram.sendMessage.skip();
}

// ================================================================================

// Applet ID: PRpmCXvK-when-a-device-connects-to-wifi-turn-on-lights-with-time-filter
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay < 18) {
Hue.turnOnAllHue.skip("Too early");
}

// ================================================================================

// Applet ID: jv5J2Dab-add-tagged-links-in-pocket-as-files-to-a-data-world-dataset
let filename = Pocket.newTaggedItemPocket.Url
if (filename.indexOf("?") != -1) {
  filename = filename.substr(0, filename.indexOf("?"))
}
filename = filename.substr(filename.lastIndexOf("/")+1)

Datadotworld.uploadFile.setFileName(filename)

// ================================================================================

// Applet ID: LudnBH5g-store-favorite-tweets-in-a-data-world-dataset
const tweet = (Twitter.newFavoriteTweet as any)
const pairs = Object.getOwnPropertyNames(Twitter.newFavoriteTweet).map(prop => prop + "||" + tweet[prop])
Datadotworld.append.setPayload(pairs.join("|||"))

// ================================================================================

// Applet ID: PBbGsVnt-store-tweets-by-a-specific-user-in-a-data-world-dataset
const tweet = (Twitter.newTweetByUser as any)
const pairs = Object.getOwnPropertyNames(tweet).map(prop => prop + "||" + tweet[prop])
Datadotworld.append.setPayload(pairs.join("|||"))

// ================================================================================

// Applet ID: NNVn2wqv-store-medium-bookmarks-in-a-data-world-dataset
const bookmark = (Medium.postBookmarkedByYou as any)
const pairs = Object.getOwnPropertyNames(bookmark).map(prop => prop + "||" + bookmark[prop])
Datadotworld.append.setPayload(pairs.join("|||"))

// ================================================================================

// Applet ID: MevXwUnt-store-reddit-posts-from-search-in-a-data-world-dataset
const post = (Reddit.newPostFromSearchReddit as any)
const pairs = Object.getOwnPropertyNames(post).map(prop => prop + "||" + post[prop])
Datadotworld.append.setPayload(pairs.join("|||"))

// ================================================================================

// Applet ID: JMSUHaWY-use-pixel-2-s-now-playing-feature-to-add-music-to-a-spotify-playlist
Spotify.addATrackToAPlaylist.setPlaylist("Pixel 2 Now Playing");
var title = AndroidDevice.newNotificationFromApp.NotificationTitle;
var byLocation = title.lastIndexOf(" by ");
if (byLocation == -1) {
  Spotify.addATrackToAPlaylist.skip();
}
else {
  var trackName = title.substring(0,byLocation);
  var artistName = title.substring(byLocation + 4);
  Spotify.addATrackToAPlaylist.setArtistName(artistName);
  Spotify.addATrackToAPlaylist.setSearchQuery("track:" + trackName);
}

// ================================================================================

// Applet ID: qvrwVku6-3-3-google
let time=moment(AndroidPhone.missAPhoneCall.OccurredAt,'MMMM DD YYYY hh:mmA','en');
let StartTime=time.format('YYYY-MM-DD HH:mm');
GoogleCalendar.addDetailedEvent.setDescription(
`来电号码：${AndroidPhone.missAPhoneCall.ContactName} ${AndroidPhone.missAPhoneCall.FromNumber}
来电时间：${StartTime}`);

// ================================================================================

// Applet ID: E5gA7he6-2-3-google
let time=moment(AndroidPhone.placeAPhoneCall.OccurredAt,'MMMM DD YYYY hh:mmA','en');
let EndTime=time.add(AndroidPhone.placeAPhoneCall.CallLength,'s').format('YYYY-MM-DD HH:mm');
GoogleCalendar.addDetailedEvent.setEndTime(EndTime);
let StartTime=time.format('YYYY-MM-DD HH:mm');
GoogleCalendar.addDetailedEvent.setDescription(
`去电号码：${AndroidPhone.placeAPhoneCall.ContactName} ${AndroidPhone.placeAPhoneCall.ToNumber}
通话时间：${AndroidPhone.placeAPhoneCall.CallLength} 秒
去电时间：${StartTime}`);

// ================================================================================

// Applet ID: k9mPizpK-post-new-google-drive-files-to-slack
if (Trigger.Filename.match(/~\$/i)) {
Slack.postToChannel.skip('Temp File Was Skipped')
}

// ================================================================================

// Applet ID: Sc2LSGeY-adds-hot-new-track-in-subreddit-to-playlist
// Clean up the song title:
var title = Reddit.newHotPostInSubreddit.Title.trim()
title = title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'")

if (title.charAt(0) == '[' && title.indexOf("]") > 0) {
  title = title.slice(0, title.indexOf("]"))
}

title = title.split('[')[0].trim()

// Try double dash (official format), fallback to single dash:
var titleSplit = title.split("--")
if (titleSplit.length != 2) {
  titleSplit = title.split("-")
}

// Perform action:
if (titleSplit.length == 2) {

  var artistName = titleSplit[0].trim()
  var trackName = titleSplit[1].trim()
  Spotify.addATrackToAPlaylist.setSearchQuery(trackName)
  Spotify.addATrackToAPlaylist.setArtistName(artistName)

} else if (titleSplit.length > 2) {

  Spotify.addATrackToAPlaylist.setSearchQuery(title)

} else {

  Spotify.addATrackToAPlaylist.skip()
}

// ================================================================================

// Applet ID: Pcm9EVNF-change-the-color-of-your-hue-lights-to-match-the-color-tier-of-your-latest-super-chat-message
if (Youtube.newSuperchat.ColorTier == "Light blue")
  {Hue.setColorAllHue.setColor("#0092ff")}
if (Youtube.newSuperchat.ColorTier == "Blue")
  {Hue.setColorAllHue.setColor("#4148b2")}

// ================================================================================

// Applet ID: f3ahzcAp-alert-bitcoin-or-ethereum-price-change-10-in-past-24-hours
// Verify that this is a price tweet
const btc = "#bitcoin #btc Price: $";
const eth = "#ethereum #eth Price: $";
const prefix = " 24hChg: ";
const suffix = "% 24Vol";
let start = Twitter.newTweetByUser.Text.indexOf(prefix)+prefix.length;
let end = Twitter.newTweetByUser.Text.indexOf(suffix);

if ((Twitter.newTweetByUser.Text.indexOf(btc)!=0
    && Twitter.newTweetByUser.Text.indexOf(eth)!=0)
    || start < 0
    || end < 0) {
      PhoneCall.callMyPhone.skip();
} else {

  // Verify that absolute value of change is > 10%
  let change = Twitter.newTweetByUser.Text.substr (start, end-start);
  if (Math.abs(parseFloat(change))<10) {
    PhoneCall.callMyPhone.skip();
  }
}

// ================================================================================

// Applet ID: SgQYkMrB-store-current-weather-reports-from-weather-underground-in-a-data-world-dataset
const forecast = (Weather.currentWeatherAtTime as any)
const pairs = Object.getOwnPropertyNames(forecast).map(prop => prop + "||" + forecast[prop])
Datadotworld.append.setPayload(pairs.join("|||"))

// ================================================================================

// Applet ID: BaSGzdXL-enciende-dispositivo-tp-link-kasa-si-son-entre-las-20-00-y-las-00-00
var timeOfDay = Meta.currentUserTime.hour()

if ( timeOfDay < 20 ) {
  // Skip if not rigth time
  Kasa.turnOn.skip("noo") 
}

// ================================================================================

// Applet ID: bMxVKURz-sansholidayhack-tweets
var tweet = Twitter.newTweetByUser.Text || "";

var urls = tweet.match(/\bhttps?:\/\/\S+/gi);
var sans = tweet.match(/#SANSHolidayHack/gi);

if (!urls && !sans) {
  GoogleSheets.appendToGoogleSpreadsheet.skip()
}

// ================================================================================

// Applet ID: j2eiBpJY-ring-motion-controlled-hue-lights-with-blink-at-night-only
var timeOfDay = Meta.currentUserTime.hour()
if (timeOfDay >= 20 || timeOfDay < 6 ) {}
else {
  Hue.turnOnAllHue.skip()
  Hue.blinkAllHue.skip()
}

// ================================================================================

// Applet ID: CUYcdgXF-turn-my-leviton-device-on-when-i-enter-an-area-but-only-between-5pm-and-7am
var hour = Meta.currentUserTime.hour()
if (hour > 7 && hour < 17) {MyLeviton.toggleSwitch.skip()}

// ================================================================================

// Applet ID: T43LMzBr-turn-on-wemo-smart-plug-when-you-get-home-after-5pm
const hour = Meta.currentUserTime.hour();
if (hour < 17) {
  WemoSwitch.attributeSocketOnDiscrete.skip('Too early');
}

// ================================================================================

// Applet ID: XMpbxJXK-tweet-to-telegram-with-filter
var tweetBody = Twitter.newTweetByUser.Text

if ( [ 'Sponsored', 'Ad' ].indexOf( tweetBody ) > -1 )

/*(tweetBody.indexOf('Sponsored'))*/ {
Telegram.sendMessage.skip();
} else {
 Twitter.newTweetByUser.Text;
}

// ================================================================================

// Applet ID: it7USd3Q-turn-on-off-ewelink-devices-when-arriving-home-only-at-night-on-brazilian-spring-summer
var timeofday = Meta.triggerTime.hour()
if (timeofday >= 6 && timeofday < 19) {
  Ewelink.switchAction.skip()
  Ewelink.plugAction.skip()
}

// ================================================================================

// Applet ID: QDxUaJWL-lights-off-when-leaving
var timeofday = Meta.triggerTime.hour()
if (timeofday >= 8 && timeofday < 16) { 
  Ewelink.switchAction.skip()
}

// ================================================================================

// Applet ID: Q5A2s7ZT-properly-mention-and-thank-new-followers
let User = Trigger.LinkToProfile.replace(/(https?\:\/\/twitter\.com\/)/g,'@');

Twitter.postNewTweet.setTweet(`Hey ${User}, Thank you for the follow!`);

// ================================================================================

// Applet ID: xMNTvQCp-say-thanks-to-the-new-twitter-follower-for-following-you
let follower_account = Twitter.newFollower.LinkToProfile.split('/')
                          .pop();
const follower_name = Twitter.newFollower.FullName;
const msg = `Hey ${follower_name}(@${follower_account}), thank you for following me`;
Twitter.postNewTweet.setTweet(msg);

// ================================================================================

// Applet ID: Jsj6qSUK-deprecated-email-alert-bitcoin-or-ethereum-price-change-5-in-1-hour
const btc = "#bitcoin #btc Price: $";
const eth = "#ethereum #eth Price: $";
const prefix = " 1hChg: ";
const suffix = "% 24hChg";
let start = Email.sendIftttAnEmailTagged.Body.indexOf(prefix);
let end = Email.sendIftttAnEmailTagged.Body.indexOf(suffix);
let isBtc = (Email.sendIftttAnEmailTagged.Body.indexOf(btc)==0);
let isEth = (Email.sendIftttAnEmailTagged.Body.indexOf(eth)==0);

// verify that this is properly formatted price email
if ((!isBtc && !isEth)
    || start < 0
    || end < 0) {
      Email.sendMeEmail.skip();
} else {

// Verify that absolute value of change is > 5%
start += prefix.length;
let change = Email.sendIftttAnEmailTagged.Body.substr (start, end-start);

if (Math.abs(parseFloat(change))<5.0) {
  Email.sendMeEmail.skip();
} else {

// build subject
let mySubject = "Price alert: Bitcoin price change +/-5% in 1 hour";  
if (isEth) {
  mySubject = "Price alert: Ethereum price change +/-5% in 1 hour";
}
Email.sendMeEmail.setSubject (mySubject);
}
}

// ================================================================================

// Applet ID: gv9bCDSR-record-ohmhours-in-a-google-spreadsheet
var msec = (Date.parse(Ohmconnect.ohmHourStart.OhmHourEnd) - Date.parse(Ohmconnect.ohmHourStart.OhmHourStart));
var hours = Math.floor(msec / 60*60*1000);
GoogleSheets.appendToGoogleSpreadsheet.setFormattedRow(Ohmconnect.ohmHourStart.OhmHourStart + '|||' + Ohmconnect.ohmHourStart.OhmHourEnd + "||| Start ||| " + hours);

// ================================================================================

// Applet ID: qmThwc6p-if-pm2-5-is-more-than-20-ppm-measured-from-air-monitor-turn-on-kasa-smart-plug
//
var data=parseInt(AirMonitor.r2NewRecord.FineParticulateMatter.toString())
if ( data <20 ) 
Kasa.turnOn.skip();

// ================================================================================

// Applet ID: VxuvPUsA-if-pm2-5-for-last-5-minutes-is-more-than-15-5ppm-measured-from-air-monitor-turn-on-kasa-smart-plug
//
var data=parseInt(AirMonitor.r2IaqBad.FineParticulateMatter.toString())
if ( data <15.5 ) 
Kasa.turnOn.skip();

// ================================================================================

// Applet ID: u7j5YBnP-save-ios-screenshots-to-one-folder
IosPhotos.createPhotoIosPhotos.skip()

// ================================================================================

// Applet ID: YwztGcVd-alert-ethereum-price-change-10-in-past-24-hours
function filter () {
  const coinLabel = "#ethereum #eth Price: $";
  const prefix = " 24hChg: ";
  const suffix = "% 24Vol";
  let start = Twitter.newTweetByUser.Text.indexOf(prefix);
  let end = Twitter.newTweetByUser.Text.indexOf(suffix);

  // verify that this is properly formatted price email
  if (Twitter.newTweetByUser.Text.indexOf(coinLabel)!=0
      || start < 0
      || end < 0) {
      Email.sendMeEmail.skip();
      return;
  }

  // Verify that absolute value of change is > 10%
  start += prefix.length;
  let change = Twitter.newTweetByUser.Text.substr (start, end-start);
  if (Math.abs(parseFloat(change))<10.0) {
    Email.sendMeEmail.skip();
    return;
  }
}

// run the filter function
filter ();

// ================================================================================

// Applet ID: mwAu5NRq-turn-on-wemo-dimmer-set-brightness-if-august-door-is-unlocked-by-a-specific-person-after-6-00-p-m
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay < 18) {
  // Skip turing brightness of light up because it is after 6pm.
  WemoDimmer.attributeDimmerOnDiscrete.skip()
  WemoDimmer.attributeDimmerBrightnessChangeDiscrete.skip()
}

// ================================================================================

// Applet ID: AH9KVGpR-post-my-instagram-photos-to-twitter-without-hashtags-at-the-ends
var text = Instagram.anyNewPhotoByYou.Caption.replace(/(\s#\S+)*$/g, "") + " " + Instagram.anyNewPhotoByYou.Url;
Twitter.postNewTweetWithImage.setTweet(text);

// ================================================================================

// Applet ID: XwnxRZqH-post-my-instagram-photos-to-twitter-and-facebook-pages-without-hashtags-at-the-ends
var text = Instagram.anyNewPhotoByYou.Caption.replace(/(\s#\S+)*$/g, "");
Twitter.postNewTweetWithImage.setTweet(text + " " + Instagram.anyNewPhotoByYou.Url);
FacebookPages.createPhotoPage.setMessage(text)

// ================================================================================

// Applet ID: wGcJ3yfX-alert-a-top-25-cryptocoin-changed-5-in-past-1-hour-bitcoin-ethereum-ripple-etc
function filter () {
  const coinLabel = "Alert: 1 hour change +/- 5% or more!";

  // verify that this is properly formatted price email
  if (Twitter.newTweetByUser.Text.indexOf(coinLabel)!=0) {
        Email.sendMeEmail.skip();
        return;
  }
  return;
}
// run the filter function
filter ();

// ================================================================================

// Applet ID: AdbxGeru-turn-your-ewelink-1-channel-switch-on-or-off-when-entering-an-area-between-4pm-and-8am
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 16 || timeOfDay < 8) {
  
} else {
  Ewelink.switchAction.skip();
}

// ================================================================================

// Applet ID: FAQC8d6W-bitcoin-chart-price
var text;
var coin;
var code;
var price;
var link;

text = Twitter.newTweetByUser.Text.toUpperCase();

if(text.indexOf("BITCOIN PRICE:") !== -1)
{
  coin = "Bitcoin";
  code = "BTC";

  price = text.substring(text.indexOf("$")+1);
  price = price.substring(0,price.indexOf(" "));

  link = text.substring(text.lastIndexOf("http"));
  link = link.substring(0,link.indexOf(" "));

  Telegram.sendPhoto.setPhotoUrl(link);
  Telegram.sendPhoto.setCaption("#" + code + " #" + coin + ": USD $" + price);
}
else
{
  Telegram.sendPhoto.skip();
}

// ================================================================================

// Applet ID: KnkMQUiy-turn-your-ewelink-1-channel-switch-on-or-off-when-entering-an-area-between-6pm-and-6am
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 18 || timeOfDay < 6) {
  
} else {
  Ewelink.switchAction.skip();
}

// ================================================================================

// Applet ID: N8QaT6Hy-receive-an-email-summary-including-your-speed-when-you-finishes-an-activity-on-strava
function precisionRound(num: number, precision: number) {
  var factor = Math.pow(10, precision);
  return Math.round(num * factor) / factor;
}

var distanceKilometers = parseFloat(Strava.newActivityByYou.DistanceMeters) / 1000;
var elapsedTimeInSeconds = parseFloat(Strava.newActivityByYou.ElapsedTimeInSeconds);
var avgSpeed = 3600 / elapsedTimeInSeconds *  distanceKilometers;

avgSpeed = precisionRound(avgSpeed, 1);
distanceKilometers = precisionRound(distanceKilometers, 1);

Email.sendMeEmail.setBody("<a href=\"" + Strava.newActivityByYou.LinkToActivity + "\"><img src=\"" + Strava.newActivityByYou.RouteMapImageUrl + "\" width=\"400\" height=\"400\"></a><br><br>\
Activity name: " + Strava.newActivityByYou.Name + "<br>\
Distance: " + distanceKilometers + " km<br>\
Elapsed time: " + Strava.newActivityByYou.ElapsedTime + "<br>\
Average speed: " + avgSpeed + " km/h<br>\
<a href=\"" + Strava.newActivityByYou.LinkToActivity + "\">View more</a>");

// ================================================================================

// Applet ID: Zc3nkJgv-turn-on-light-when-android-connects-to-wifi-if-after-5-00pm
var hour = Meta.currentUserTime.hour()
if (hour < 17) {
  Kasa.turnOn.skip("Too Early")
} else if (hour > 17)  
{
 Kasa.turnOn
}

// ================================================================================

// Applet ID: QnikZ9sQ-ethereum-chart-price
var text;
var coin;
var code;
var price;

text = Twitter.newTweetByUser.Text.toUpperCase();

if(text.indexOf("ETHEREUM PRICE:") !== -1)
{
  coin = "Ethereum";
  code = "ETH";

  price = text.substring(text.indexOf("$")+1);
  price = price.substring(0,price.indexOf(" "));

  Telegram.sendPhoto.setPhotoUrl(Twitter.newTweetByUser.LinkToTweet);
  Telegram.sendPhoto.setCaption("#" + code + " #" + coin + ": USD $" + price);
}
else
{
  Telegram.sendPhoto.skip();
}

// ================================================================================

// Applet ID: Ba7Q3zhs-playlist-every-song-posted-to-a-subreddit
// Clean up the song title:
var title = Reddit.newPostInSubreddit.Title.trim()
title = title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'")

if (title.charAt(0) == '[' && title.indexOf("]") > 0) {
  title = title.slice(0, title.indexOf("]"))
}

title = title.split('[')[0].trim()

// Try double dash (official format), fallback to single dash:
var titleSplit = title.split("--")
if (titleSplit.length != 2) {
  titleSplit = title.split("-")
}

// Perform action:
if (titleSplit.length == 2) {

  var artistName = titleSplit[0].trim()
  var trackName = titleSplit[1].trim()
  Spotify.addATrackToAPlaylist.setSearchQuery(trackName)
  Spotify.addATrackToAPlaylist.setArtistName(artistName)

} else if (titleSplit.length > 2) {

  Spotify.addATrackToAPlaylist.setSearchQuery(title)

} else {

  Spotify.addATrackToAPlaylist.skip()
}

// ================================================================================

// Applet ID: HTAyiwD9-update-min-steps-goal
if(parseInt(Beeminder.datapointAdded.DatapointValue) < 5000){
  Beeminder.addData.setDatapointValue("0");
  Beeminder.addData.setDatapointComment("Didn't pass 5000 steps today ("+ Beeminder.datapointAdded.DatapointValue+")");
}

// ================================================================================

// Applet ID: Yr3jNU4b-sonoff-turns-on-based-on-location-and-time
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay >= 18 || timeOfDay < 6 ) {

// Will Continue as Normal

} else {

// Skip setting scene

Ewelink.switchAction.skip()

}

// ================================================================================

// Applet ID: U5pHDhMv-if-you-arrive-between-6pm-and-6am-then-activate-scene
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay >= 18 || timeOfDay < 6 ) {
} else {
Kasa.activateScene.skip()
}

// ================================================================================

// Applet ID: Y4QydwXa-start-irobot-if-you-leave-an-area-before-2pm
var hour     = Meta.currentUserTime.hour()

if (hour > 14) {  Irobot.startRobot.skip()}

// ================================================================================

// Applet ID: nTrAEcBY-gastos-anade-gastos-a-una-hoja-de-calculo-de-google-con-el-widget-de-notas-para-moviles
var gasto = DoNote.doNoteNewCommandCommon.NoteText.substring(DoNote.doNoteNewCommandCommon.NoteText.indexOf(" ") + 1);
var categoria = DoNote.doNoteNewCommandCommon.NoteText.substring(0, DoNote.doNoteNewCommandCommon.NoteText.indexOf(" "));
var fecha = DoNote.doNoteNewCommandCommon.OccurredAt;
var url = DoNote.doNoteNewCommandCommon.LocationMapURL;
var fila = fecha + "|||" + url + "|||" + categoria + "|||" + gasto;
GoogleSheets.appendToGoogleSpreadsheet.setFormattedRow(fila);

// ================================================================================

// Applet ID: r39QeYt8-set-yeelight-scene-if-enter-specific-area-at-7pm
var time = Meta.triggerTime;

if(time.hour() < 19){
  Yeelight.setScene.skip()
}

// ================================================================================

// Applet ID: aSQx6wd5-turn-on-kasa-lights-between-12mn-to-6am
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay > 6) {
// Skip setting scene
    Kasa.turnOn.skip("Kasa skipped, hour is "+timeOfDay)
} else {
// Will Continue as Normal
  }

// ================================================================================

// Applet ID: rC5QtGu6-add-saved-songs-to-a-monthly-playlist
Spotify.addATrackToAPlaylist.setPlaylist(
  Meta.triggerTime.format("MMMM [']YY")
)

// ================================================================================

// Applet ID: dmJWL9jH-enable-additional-artificial-plant-illumination
var doNotTurnOnTime = {hour:19, minute:59, second:59}
var time = Meta.currentUserTime

if (doNotTurnOnTime.hour < time.hour()) {
  Smartlife.turnOn.skip("Not turned on, sun sets after sleeping time")
}

// ================================================================================

// Applet ID: yuRsDW4V-go-and-clean-onlyweekday
var triggerday = Meta.triggerTime.weekday()

if ( triggerday >= 1 || triggerday <= 5 ) {
  // start robot
}

// ================================================================================

// Applet ID: U8dWMDSp-copy-of-google-calendar-event-to-ios-calendar
var beginTime = moment(GoogleCalendar.newEventAdded.Starts, "MMMM D, YYYY at HH:mmA", "en")
var endTime = moment(GoogleCalendar.newEventAdded.Ends, "MMMM D, YYYY at HH:mmA", "en")
var duration = moment.duration(endTime.diff(beginTime))

IosCalendar.createCalendarEvent.setDuration(String(duration.asMinutes()))

// ================================================================================

// Applet ID: FgQqPT82-set-popular-submissions-from-r-amoledbackgrounds-as-android-background
const { ImageURL: imgUrl, Content: content} = Reddit.newHotPostInSubreddit;
if (!imgUrl || imgUrl !== content) {
  const postURL = Reddit.newHotPostInSubreddit.PostURL;
  const skipReason = `No image associated with post: ${postURL}`;
  AndroidDevice.setWallpaper.skip(skipReason);
} else {
  AndroidDevice.setWallpaper.setPhotoUrl(imgUrl);
}

// ================================================================================

// Applet ID: wE8h9egp-sms-to-todoist
var fullmsg = Sms.sendIftttATextTagged.MessageNoHashtag

// var priorityindex = fullmsg.search(/ [1-4] /)

// if(priorityindex != -1)
// {
//   var priority = fullmsg.charAt(priorityindex+1)
//   Todoist.createTask.setPriority(priority)
//   fullmsg = fullmsg.replace(/ [1-4] /, " ")
// }

// var duestart = fullmsg.search(/ [0-9]*\/[0-9]*\/[0-9]*/)

var fields = fullmsg.split(/ (?=[1-4])/m);

while(fields.length != 0)
{
  var str = fields.shift()
  if(str.search(/[a-z]/) != -1)
  {
    Todoist.createTask.setTaskContent(str)
  }
  else if(str.search(/\//) != -1)
  {
    Todoist.createTask.setDueDate(str)
  }
  else if(str.search(/\d/) != -1)
  {
    Todoist.createTask.setPriority(str)
  }
}

// ================================================================================

// Applet ID: VB2UQTKk-turn-wemo-off-with-when-emissions-on-watttime-are-high
if(Watttime.switchOnOff.SwitchOn === 'true') {
  WemoSwitch.attributeSocketOffDiscrete.skip()
} else {
  WemoSwitch.attributeSocketOnDiscrete.skip()
}

// ================================================================================

// Applet ID: CK7pP2WH-arlo-low-battery
var hour     = Meta.currentUserTime.hour()

if (hour > 18) {
  Email.sendMeEmail.skip("Too Late")
}

if (hour < 5) {
  Email.sendMeEmail.skip("Too Early")
}

// ================================================================================

// Applet ID: JnBdYRxi-add-spotify-song-from-liked-youtube-video
var title = Youtube.newLikedVideo.Title;
title = title.replace(/ vs |(Ultra Music)|(Silk Music)|(FREE DOWNLOAD)|Live|Official|Music|Video|Audio|Lyric|Download|HQ|Quality|HD|4K|feat|ft.|[&.?*+^$[\]\\(){}|-]/g, ' ')
Spotify.addATrackToAPlaylist.setSearchQuery(title)

// ================================================================================

// Applet ID: uwjqcaRm-npr-pres-trump-syria-info-email
var title = Npr.newsStoryPublished.StoryTitle
if(title.search("Trump") == -1 && title.search("Syria") == -1) {
  EmailDigest.sendDailyEmail.skip()
}

// ================================================================================

// Applet ID: fgatQzXM-turn-off-the-tp-link-smart-plug-with-when-emissions-on-watttime-are-high
if (Watttime.switchOnOff.SwitchOn === 'true' ) {
  Kasa.turnOff.skip()
} else {
  Kasa.turnOn.skip()
}

// ================================================================================

// Applet ID: z6NtSgBd-if-new-tweet-from-search-for-struts-by-cvenew
if (Twitter.newTweetByUser.Text.indexOf('Struts') === -1) {
  Slack.postToChannel.skip();
}

// ================================================================================

// Applet ID: CGua6dtX-send-slack-message-when-entering-a-location-on-a-weekday
// Only send on weekdays
var weekday = Meta.currentUserTime.weekday();
if (weekday === 6 || weekday === 0 ) {
  Slack.postToChannel.skip()
}

// ================================================================================

// Applet ID: QVCf2KiM-instagram-post-with-hashtag-to-formated-wordpress-photopost
let caption: string = Instagram.newPhotoByYouTagged.Caption;

        let arr1: string[] = caption.split(" ");
        let arr2: string[] = Instagram.newPhotoByYouTagged.CaptionNoTag.split(" ");

        // get the hashtag by diff the CaptionNoTag to caption
        let hashTag: string = arr1.filter(x => arr2.indexOf(x) < 0)[0];

        // get the title  (caption from start to first linebreak)
        let title: string = caption.substring(0, caption.indexOf("\n")).replace(/#/g,"");

        // get the text body after first line break to the hashtag
        let body: string = caption.substring(caption.indexOf("\n"))
        .trim()
        .split(hashTag)[0]
        .replace(/#/g,""); // remove '#'s

        // get the tags, words after the hashtag as comma seperated list
        let tags: string = caption.split(hashTag)[1]
        .trim()
        .replace(/#/g,"")
        .split(/\s+/g).join(", ");

        Wordpress.createPhotoPostWp.setTitle(title);

        Wordpress.createPhotoPostWp.setCaption(`${body} <br />
        via Instagram <br /><a href="${Instagram.newPhotoByYouTagged.Url}"
        alt="Intagram Link">${Instagram.newPhotoByYouTagged.Url}</a>`);

        Wordpress.createPhotoPostWp.setTags(tags);

// ================================================================================

// Applet ID: jSXbHUKn-turn-on-lights-when-you-get-home-at-night-summer
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay < 20 && timeOfDay > 4) {
  Lifx.turnOn.skip();
} else {
}

// ================================================================================

// Applet ID: xvkMiNGb-create-monthly-archives-for-tracks-added-to-a-playlist-and-save-them
var dateString = Meta.triggerTime.format("MMMM") + " " + Meta.triggerTime.format("YYYY");

var playlist = Spotify.newTrackAddedToPlaylist.PlaylistName;

playlist = playlist.replace("JQBX :: Starred", "Starpack");
playlist = playlist.replace("╲▏ ．．❤ Monthly ．．▕┈┈┈┈| //_//", "Best of");

playlist = playlist + " - " + dateString;

Spotify.addATrackToAPlaylist.setPlaylist(playlist);

// ================================================================================

// Applet ID: GutUrxFv-take-on-the-1p-savings-challenge
var day_of_year = Meta.currentUserTime.format('DDD');
var amount = parseInt(day_of_year) / 100;
Monzo.potDeposit.setAmount(amount.toFixed(2));

// ================================================================================

// Applet ID: FPG3tAsK-round-up-my-card-purchases-to-the-nearest-1
var amount = parseFloat(Monzo.cardPurchase.AmountInAccountCurrency);
var c = Math.ceil(amount);
var remainder = c - amount;
var roundedRemainder = remainder.toFixed(2);
if (amount > 0 && remainder > 0) {
  Monzo.potDeposit.setAmount(roundedRemainder);
}

// ================================================================================

// Applet ID: JBzYH7RX-copy-airbnb-listing-to-calendar
if (GoogleCalendar.newEventAdded.Title.toLowerCase() !== "not available") {
  if (GoogleCalendar.newEventAdded.Where.toLowerCase() === "Chico Charmer Close to Downtown Bedroom 1".toLowerCase()) {
    GoogleCalendar.addDetailedEvent.setTitle("127 W 1st Bedroom 1");
  } else if (GoogleCalendar.newEventAdded.Where.toLowerCase() === "Chico Charmer Close to Downtown Bedroom 2".toLowerCase()) {
    GoogleCalendar.addDetailedEvent.setTitle("127 W 1st Bedroom 2");
  } else if (GoogleCalendar.newEventAdded.Where.toLowerCase() === "Chico Charmer Close to Downtown Entire House".toLowerCase()) {
    GoogleCalendar.addDetailedEvent.setTitle("127 W 1st Entire House");
  } else if (GoogleCalendar.newEventAdded.Where.toLowerCase() === "Charmer in the Avenues Close to Downtown".toLowerCase()) {
    GoogleCalendar.addDetailedEvent.setTitle("1440 Citrus Entire House");
  } else if (GoogleCalendar.newEventAdded.Where.toLowerCase() === "Charmer in the Aves Close to Downtown Guest House".toLowerCase()) {
    GoogleCalendar.addDetailedEvent.setTitle("1440 Citrus Guest House");
  } else {
    GoogleCalendar.addDetailedEvent.setTitle("Invalid Title Call Adam 530-520-7331");    
  }
  GoogleCalendar.addDetailedEvent.setAllDay("true");
  GoogleCalendar.addDetailedEvent.setStartTime(GoogleCalendar.newEventAdded.Starts);
  GoogleCalendar.addDetailedEvent.setEndTime(GoogleCalendar.newEventAdded.Ends);
  GoogleCalendar.addDetailedEvent.setLocation(GoogleCalendar.newEventAdded.Where);
  GoogleCalendar.addDetailedEvent.setDescription(GoogleCalendar.newEventAdded.Description);
} else {
  GoogleCalendar.addDetailedEvent.skip();
}

// ================================================================================

// Applet ID: LFz4cb9u-send-me-a-weekly-spending-digest
var d = Meta.triggerTime
var foreignCurrency = false;
if (Monzo.cardPurchase.AccountCurrencyCode != Monzo.cardPurchase.LocalCurrencyCode) {
  foreignCurrency = true;
}

var message = Monzo.cardPurchase.AccountCurrencySymbol + Monzo.cardPurchase.AmountInAccountCurrency + " ";

if (foreignCurrency) {
  message += Monzo.cardPurchase.LocalCurrencySymbol + Monzo.cardPurchase.AmountInLocalCurrency + " (" + Monzo.cardPurchase.LocalCurrencyCode + ") ";
}

message += "on " + d.format("dddd") + " at " + d.format("h:mm A");

EmailDigest.sendWeeklyEmail.setMessage(message);

// ================================================================================

// Applet ID: EfZQpjbd-round-up-my-card-purchases-to-the-nearest-50p
var amount = parseFloat(Monzo.cardPurchase.AmountInAccountCurrency);
var remainder = (Math.ceil(amount*2)/2) - amount
var roundedRemainder = remainder.toFixed(2);
if (amount > 0 && remainder > 0) {
  Monzo.potDeposit.setAmount(roundedRemainder);
}

// ================================================================================

// Applet ID: Dyh6aFYL-take-on-the-1-weekly-savings-challenge
var week_of_year = Meta.currentUserTime.format('w');
var amount = parseInt(week_of_year);
Monzo.potDeposit.setAmount(amount.toFixed(2));

// ================================================================================

// Applet ID: vcjF6GyL-save-as-you-run-or-cycle-with-strava
var distance = parseInt(Strava.newActivityByYou.DistanceMeters);
var amount = distance/1000;
Monzo.potDeposit.setAmount(amount.toFixed(2));

// ================================================================================

// Applet ID: K3EJ8yQ6-get-rewarded-as-you-run-or-cycle-with-strava
var distance = parseInt(Strava.newActivityByYou.DistanceMeters);
var amount = distance/1000;
Monzo.potWithdraw.setAmount(amount.toFixed(2));

// ================================================================================

// Applet ID: rNnexgXa-don-t-buy-your-lunch-demotivator-one-off
var format = 'hh:mm:ss'

var beforeTime = moment('11:30:00', format);
var afterTime = moment('13:30:00', format);

if (Meta.triggerTime.isBetween(beforeTime, afterTime) && Meta.triggerTime.isoWeekday() < 6) {
  var amount = parseFloat(Monzo.cardPurchaseWithMerchant.AmountInAccountCurrency) * Math.pow(1.000191780821917808,3650);
  var url = "https://en-gb.calculatestuff.com/financial/compound-interest-calculator?initial_investment=" + parseFloat(Monzo.cardPurchaseWithMerchant.AmountInAccountCurrency) + "&interest_rate=7.000&regular_investment=0.00&investment_frequency=1&term=10&compound_frequency=1&start_date=" + Meta.triggerTime.format("DD-MM-YYYY") + "#results"
  IfNotifications.sendRichNotification.setMessage("You just wasted a potential " + Monzo.cardPurchaseWithMerchant.AccountCurrencySymbol + amount.toFixed(2) + " by buying your lunch");
  IfNotifications.sendRichNotification.setLinkUrl(url);
}
else
{
  IfNotifications.sendRichNotification.skip();
}

// ================================================================================

// Applet ID: KHLe6RhM-don-t-buy-your-lunch-demotivator-daily
var format = 'hh:mm:ss'

var beforeTime = moment('11:30:00', format);
var afterTime = moment('13:30:00', format);

if (Meta.triggerTime.isBetween(beforeTime, afterTime) && Meta.triggerTime.isoWeekday() < 6) {
  var PMT = parseFloat(Monzo.cardPurchaseWithMerchant.AmountInAccountCurrency) * 20;
  var r = 0.07;
  var n = 12;
  var t = 10;
  var amount = PMT * ((Math.pow((1 + r/n),(n*t)) - 1) / (r/n)) * (1+r/n)
  var url = "https://en-gb.calculatestuff.com/financial/compound-interest-calculator?initial_investment=0&interest_rate=7.000&regular_investment=" + PMT + "&investment_frequency=1&term=10&compound_frequency=2&start_date=" + Meta.triggerTime.format("DD-MM-YYYY") + "#results"
  IfNotifications.sendRichNotification.setMessage("If you buy your lunch every work-day in the next 10 years, you've potentially wasted " + Monzo.cardPurchaseWithMerchant.AccountCurrencySymbol + amount.toFixed(2));
  IfNotifications.sendRichNotification.setLinkUrl(url);
}
else
{
  IfNotifications.sendRichNotification.skip();
}

// ================================================================================

// Applet ID: WE2Pg4wV-take-on-the-weekly-saving-challenge
const dayOfWeek = moment().isoWeekday(); // monday is 1, sunday is 7
Monzo.potDeposit.setAmount((dayOfWeek * 1).toString());

// ================================================================================

// Applet ID: wPjuTRDe-if-i-spend-in-a-foreign-currency-withdraw-the-amount-in-pounds-from-a-pot
if (Monzo.cardPurchase.AccountCurrencyCode == Monzo.cardPurchase.LocalCurrencyCode) {
  Monzo.potWithdraw.skip();
}

Monzo.potWithdraw.setAmount(Monzo.cardPurchase.AmountInAccountCurrency)

// ================================================================================

// Applet ID: YWw8tFCm-redeem-grocery-purchases-from-a-pot
if ( Monzo.cardPurchase.Category == "Groceries" ) {
  Monzo.potWithdraw.setAmount(Monzo.cardPurchase.AmountInAccountCurrency)
} else {
  Monzo.potWithdraw.skip("Not a Groceries Purchase")
}

// ================================================================================

// Applet ID: dcLZG8Hn-redeem-entertainment-spending-from-a-pot
if ( Monzo.cardPurchase.Category == "Entertainment" ) {
  Monzo.potWithdraw.setAmount(Monzo.cardPurchase.AmountInAccountCurrency)
} else {
  Monzo.potWithdraw.skip("Not an Entertainment Purchase")
}

// ================================================================================

// Applet ID: pshpg23u-redeem-eating-out-spending-from-a-pot
if ( Monzo.cardPurchase.Category == "Eating Out" ) {
  Monzo.potWithdraw.setAmount(Monzo.cardPurchase.AmountInAccountCurrency)
} else {
  Monzo.potWithdraw.skip("Not an Eating Out Purchase")
}

// ================================================================================

// Applet ID: cZm8Yxyk-round-up-my-card-purchases-to-the-nearest-10p
var saveAmount = 10 - parseInt(Monzo.cardPurchase.AmountInAccountCurrency.slice(-1))
Monzo.potDeposit.setAmount("0.0" + saveAmount.toString())

// ================================================================================

// Applet ID: myGCgt4N-each-day-add-to-a-pot-the-number-of-pence-equal-to-the-day-s-highest-forecast-temperature
if (parseInt(Weather.currentWeatherAtTime.HighTempCelsius,10) > 0) {
  Monzo.potDeposit.setAmount('0.'+Weather.currentWeatherAtTime.HighTempCelsius)
} else {
  Monzo.potDeposit.skip("Too cold")
}

// ================================================================================

// Applet ID: WZx5zE9y-adding-music-to-spotify-from-shazam
var _message = Telegram.newPmTextFilter.Text;

var _startPos = _message.search("discover");

var _middlePos = _message.search("by");

var _endPos = _message.search("http");

var _songName = _message.slice(_startPos + 9, _middlePos);
var _artistName = _message.slice(_middlePos + 3, _endPos - 2);

Spotify.addATrackToAPlaylist.setArtistName(_artistName);
Spotify.addATrackToAPlaylist.setSearchQuery(_songName);

// ================================================================================

// Applet ID: LW3Hqjwp-grab-reddit-post-s-actual-url-for-new-top-posts-in-subreddit-and-save-to-pocket
function ValidURL(str: string) {
  var expression = /[-a-zA-Z0-9@:%_\+.~#?&//=]{2,256}\.[a-z]{2,4}\b(\/[-a-zA-Z0-9@:%_\+.~#?&//=]*)?/gi;
  var regex = new RegExp(expression);
  if(!regex.test(str)) {
    return false;
  } else {
    return true;
  }
}

if (ValidURL(Reddit.newTopPostInSubreddit.Content)) {
  Pocket.readItLater.setUrl(Reddit.newTopPostInSubreddit.Content);
} else {
  Pocket.readItLater.setUrl(Reddit.newTopPostInSubreddit.PostURL);
}

// ================================================================================

// Applet ID: GjRkZcLg-iftttgjrkzclg-nuevo-articulo-en-carpeta-tecnologia-programacion-email
var hour = Meta.currentUserTime.hour()
var wday = Meta.currentUserTime.format('dddd').toLowerCase()

if(hour<8 || hour>=21 || (!wday.match("sat") && !wday.match("sun") && hour>=9 && hour<17) || (wday.match("fri") && hour>=17 && hour<19) || ((wday.match("sat") || wday.match("sun")) && hour<12)){
  Email.sendMeEmail.skip()
}

// ================================================================================

// Applet ID: TqjBNTP9-overground-alerts
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay >= 21 || timeOfDay < 5 ) {
  // Skip sending me a push notification
  IfNotifications.sendNotification.skip("Too late")
}

// ================================================================================

// Applet ID: uWhKPNgC-turn-your-ewelink-1-channel-plug-on-or-off-when-entering-an-area-between-6pm-and-6am
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 18 || timeOfDay < 6) {
  
} else {
  Ewelink.plugAction.skip();
}

// ================================================================================

// Applet ID: aPNDBQMU-automatically-create-monthly-playlists-for-saved-tracks
Spotify.addATrackToAPlaylist.setPlaylist(Meta.currentUserTime.format("MMMM YYYY"));

// ================================================================================

// Applet ID: U2JCqtHi-redeem-transport-spending-from-a-pot
if ( Monzo.cardPurchase.Category == "Transport" ) {
  Monzo.potWithdraw.setAmount(Monzo.cardPurchase.AmountInAccountCurrency)
} else {
  Monzo.potWithdraw.skip("Not a Transport Purchase")
}

// ================================================================================

// Applet ID: ftTqakir-weekly-email-digest-of-long-stories-from-r-maliciouscompliance
// To get only long stories
var Content = Reddit.newTopPostInSubreddit.ContentHTML.toString();
if (Content.length < 4000){
    EmailDigest.sendWeeklyEmail.skip("This post had less than 4000 characters.")
}

// ================================================================================

// Applet ID: zzpUytAk-only-turn-on-tp-link-switch-at-night
var hour = Meta.currentUserTime.hour(), month = Meta.currentUserTime.month();
if (hour<19&&hour>7){Kasa.turnOn.skip();}

// ================================================================================

// Applet ID: mCSYhwbB-if-arlo-detects-motion-between-midnight-and-5am-then-blink-hue-lights
var hour     = Meta.currentUserTime.hour()
if (hour > 5) {
  Hue.blinkAllHue.skip("Blink only during night")
}

// ================================================================================

// Applet ID: JU7jrD3z-turn-on-hue-lights-in-selected-scene-if-arlo-detects-motion
var timeOfDay = Meta.currentUserTime.hour()

if (timeOfDay >= 22 || timeOfDay < 6 ) {

// Will Continue as Normal

} else {

// Skip setting scene

Hue.turnOnAllHue.skip()

}

// ================================================================================

// Applet ID: wj2DacCz-sync-posts-saved-from-reddit-to-pocket-queue
var ExcludeList = ["EarthPorn", "spaceporn", "AccidentalRenaissance", "Art", "space", "itookapicture", "photography", "HumanPorn", "wallpaper", "woahdude", "photocritique", "pic", "pics", "streetphotography", "PictureChallenge", "urbanexploration", "BirdPhotography", "portraits" ];
var check = ExcludeList.indexOf(Reddit.newSaveByYouReddit.Subreddit); 
if (check > 0 ){
  Pocket.readItLater.skip("The Subreddit in Pics Subreddit list. So, not saving in pocket.")
};

// ================================================================================

// Applet ID: GEPRsdt8-weekly-email-digest-of-long-stories-from-reddit
// To get only long stories
var Content = Reddit.newHotPostInSubreddit.ContentHTML.toString();
if (Content.length < 4000){
  EmailDigest.sendWeeklyEmail.skip("This post had less than 4000 characters.")
}

// ================================================================================

// Applet ID: bfH9dyQ6-redeem-travelmoney-from-pot
var Merchant = Monzo.cardPurchase.MerchantName
var Currency = Monzo.cardPurchase.LocalCurrencyCode
var ForeignMerchants = ['atm'];
var CurrencyCode = ['gbp'];

// any matches will return 0 or higher, eg first in list will be 0, next 1, etc
if ((CurrencyCode.indexOf(Currency.toLowerCase()) > -1) || (ForeignMerchants.indexOf(Merchant.toLowerCase()) == -1)) {
  //skip if any currency is matched, OR if any merchants arent found
  Monzo.potWithdraw.skip("Not a #TravelMoney purchase")
}

// ================================================================================

// Applet ID: maSC8vrm-add-monzo-card-purchases-to-google-calendar
var Address = Monzo.cardPurchase.MerchantAddress

  //Test for address else it's an Online Transaction
if (Address.length <= 0 || Address == "," || Address ==", ," || Address ==", , "|| Address ==", ") {
     GoogleCalendar.addDetailedEvent.setLocation("Online Transaction")
  }
else {
    GoogleCalendar.addDetailedEvent.setLocation(Monzo.cardPurchase.MerchantName + ", " + Monzo.cardPurchase.MerchantAddress)
  }

// ================================================================================

// Applet ID: DdCiTutM-start-sonos-when-i-come-home-unless-it-s-late
var hour = Meta.currentUserTime.hour()

if (hour < 9) {
  Sonos.playFavorite.skip("Too early")
}

if (hour > 19) {
  Sonos.playFavorite.skip("Too late")
}

// ================================================================================

// Applet ID: sm4yAuLS-when-i-arrive-home-from-work-dock-roomba
var timeOfDay = Meta.currentUserTime.hour();

if (timeOfDay > 0 && timeOfDay < 17) {
  Irobot.dockRobot.skip()
}

// ================================================================================

// Applet ID: vU2FQeWx-brighten-the-lights
if (Caavo.voiceSearch.Text.indexOf("brighten the lights") == -1) {
  Hue.setBrightnessAllHue.skip();
}

// ================================================================================

// Applet ID: usCEVWfD-dim-the-lights
if (Caavo.voiceSearch.Text.indexOf("dim the lights") == -1) {
  Hue.setBrightnessAllHue.skip();
}

// ================================================================================

// Applet ID: jaFzwp7s-change-the-color-of-your-nanoleaf-lights-based-on-your-air-quality
let aqi = parseInt(Kaiterra.lasereggAqi.Aqi)

if (aqi >= 0 && aqi <= 50) {
  Nanoleaf.changeColorRequest.setValue("25aa68")
} else if (aqi > 50 && aqi <= 100) {
  Nanoleaf.changeColorRequest.setValue("ff9900")
} else if (aqi > 100 && aqi <= 150) {
  Nanoleaf.changeColorRequest.setValue("ff6600")
} else if (aqi > 150 && aqi <= 200) {
  Nanoleaf.changeColorRequest.setValue("e40000")
} else if (aqi > 200 && aqi <= 300) {
  Nanoleaf.changeColorRequest.setValue("ae0043")
} else {
  Nanoleaf.changeColorRequest.setValue("6c003b")   
}

// ================================================================================

// Applet ID: dNu9sP2h-change-the-color-of-your-philips-hue-lights-based-on-your-air-quality
let aqi = parseInt(Kaiterra.lasereggAqi.Aqi)

if (aqi >= 0 && aqi <= 50) {
  Hue.setColorAllHue.setColor("25aa68")
} else if (aqi > 50 && aqi <= 100) {
  Hue.setColorAllHue.setColor("ff9900")
} else if (aqi > 100 && aqi <= 150) {
  Hue.setColorAllHue.setColor("ff6600")
} else if (aqi > 150 && aqi <= 200) {
  Hue.setColorAllHue.setColor("e40000")
} else if (aqi > 200 && aqi <= 300) {
  Hue.setColorAllHue.setColor("ae0043")
} else {
  Hue.setColorAllHue.setColor("6c003b")   
}

// ================================================================================

// Applet ID: R87aAgms-water-my-yard-if-moisture-level-is-below-50
if(parseInt(Netro.sensorData.Moisture)>50){
  Netro.water.skip()
}

// ================================================================================

// Applet ID: qdUXaiLG-do-not-water-my-yard-if-moisture-level-is-above-80
if(parseInt(Netro.sensorData.Moisture)<80){
  Netro.noWater.skip()
}

// ================================================================================

// Applet ID: GCXtmkg6-do-not-water-my-yard-if-netatmo-detects-rain
if(parseFloat(Netatmo.rainTodayAmount.MeasuredRainfallMM)<5){
  Netro.noWater.skip()
}

// ================================================================================

// Applet ID: DJaWHkKp-do-not-water-my-yard-if-netatmo-detects-rain-yesterday
if(parseFloat(Netatmo.rainYesterdayAmount.MeasuredRainfallMM)<5){
  Netro.noWater.skip()
}

// ================================================================================

// Applet ID: WSjKdMJv-report-yesterday-s-rainfall-measurement-from-netatmo-to-netro
Netro.reportWeather.setDate(Netatmo.rainYesterdayAmount.MeasuredAt)
Netro.reportWeather.setRain(Netatmo.rainYesterdayAmount.MeasuredRainfallMM)
Netro.reportWeather.setRainProb("100")

// ================================================================================

// Applet ID: xYTMWu2K-report-today-s-rainfall-measurement-from-weatherflow-to-netro
Netro.reportWeather.setDate(Netatmo.rainTodayAmount.MeasuredAt)
Netro.reportWeather.setRain(Netatmo.rainTodayAmount.MeasuredRainfallMM)
Netro.reportWeather.setRainProb("100")

// ================================================================================

// Applet ID: C3zSYvsA-report-today-s-rainfall-measurement-from-netatmo-to-netro
Netro.reportWeather.setDate(AmbientWeather.dailyraininGt.Date)
Netro.reportWeather.setRain((parseFloat(AmbientWeather.dailyraininGt.Rainfall)*25.4).toString())
Netro.reportWeather.setRainProb("100")

// ================================================================================

// Applet ID: uxRkXZw2-water-my-yard-if-moisture-level-is-below-40
if(parseInt(Netro.sensorData.Moisture)>40){
  Netro.water.skip()
}

// ================================================================================

// Applet ID: BGW8CnkQ-water-my-yard-if-moisture-level-is-below-60
if(parseInt(Netro.sensorData.Moisture)>60){
  Netro.water.skip()
}

// ================================================================================

// Applet ID: CsSNif3Z-water-my-yard-if-moisture-level-is-below-70
if(parseInt(Netro.sensorData.Moisture)>70){
  Netro.water.skip()
}

// ================================================================================

// Applet ID: Q65aMU2T-water-my-yard-if-moisture-level-is-below-80
if(parseInt(Netro.sensorData.Moisture)>80){
  Netro.water.skip()
}

// ================================================================================

// Applet ID: NDMbXpUz-do-not-water-my-yard-if-moisture-level-is-above-90
if(parseInt(Netro.sensorData.Moisture)<90){
  Netro.noWater.skip()
}

// ================================================================================

// Applet ID: AbJa2wFf-do-not-water-my-yard-if-moisture-level-is-above-70
if(parseInt(Netro.sensorData.Moisture)<70){
  Netro.noWater.skip()
}

// ================================================================================

// Applet ID: vEBFu7Ns-save-the-date
// if the date is 22/05/2019, we should deposit 46p (22 + 5 + 19)

var momentObject = Meta.currentUserTime

var date_of_month = momentObject.date()
var month = momentObject.month() + 1
var year = Number(momentObject.format("YY"))

var depositAmount = ((date_of_month + month + year) / 100).toFixed(2)
var depositAmountString = depositAmount.toString()

Monzo.potDeposit.setAmount(depositAmountString);

// ================================================================================

// Applet ID: CY4TV2dy-reverse-1-weekly-savings-challenge
var week_of_year = Meta.currentUserTime.format('w');
var week_number = parseInt(week_of_year); 
var amount= (53-week_number);
Monzo.potDeposit.setAmount(amount.toFixed(2));

// ================================================================================

// Applet ID: vcerqM7L-send-my-pet-s-activity-to-google-doc
var hour = Meta.triggerTime.hour()
var minute = Meta.triggerTime.minute()
var timeHour = 24

if(hour%timeHour > 0 && minute == 0)
  GoogleDocs.appendToGoogleDoc.skip()

// ================================================================================

// Applet ID: VZ4Cfq5s-send-my-pet-s-detailed-activity-to-google-sheets
var hour = Meta.triggerTime.hour()
var hourString = hour.toString()



if(hour%24 > 0 )
  GoogleSheets.appendToGoogleSpreadsheet.skip()

// ================================================================================

// Applet ID: Y9jLAzSn-call-me-with-my-pet-s-status
var minute = Meta.triggerTime.minute()
var minuteString = minute.toString()



if(minute%10 == 0 )
PhoneCall.callMyPhone.skip()

// ================================================================================

// Applet ID: FHtxp9f8-email-me-when-a-new-applet-is-published
var hour = Meta.triggerTime.hour()
var timeHour = 24
var minute = Meta.triggerTime.minute()

if(hour%timeHour > 0 && minute%10 > 0 )
  Email.sendMeEmail.skip()

// ================================================================================

// Applet ID: cdgE3cpK-email-me-when-new-actions-or-triggers-are-available
var hour = Meta.triggerTime.hour()
var minute = Meta.triggerTime.minute()
var timeHour = 24

if(hour%timeHour > 0 && minute%0 >0 )
  Email.sendMeEmail.skip()

// ================================================================================

// Applet ID: GJS89Gwt-send-my-pet-s-detailed-activity-to-dropbox
var hour = Meta.triggerTime.hour()
var timeHour = 24
var minute = Meta.triggerTime.minute()

if(hour%timeHour > 0 && minute%10 > 0 )
  Dropbox.appendToTextFileDb.skip()

// ================================================================================

// Applet ID: UQbMhjyL-send-an-ios-calendar-event-when-my-pet-has-not-met-their-goal
var hour = Meta.triggerTime.hour()
var minute = Meta.triggerTime.minute()
var timeHour = 24

if(hour%timeHour > 0 && minute == 0)
  IosCalendar.createCalendarEvent.skip()

// ================================================================================

// Applet ID: fZYq9KMs-send-a-google-calendar-event-when-my-pet-has-not-met-their-goal
var hour = Meta.triggerTime.hour()
var minute = Meta.triggerTime.minute()
var timeHour = 24

if(hour%timeHour > 0 && minute%15 > 0)
  GoogleCalendar.quickAddEvent.skip()

// ================================================================================

// Applet ID: dgFMEb5G-text-me-when-my-pet-s-temperature-is-too-high
var minute = Meta.triggerTime.minute()
var minuteString = minute.toString()
var runday = Meta.triggerTime.day()
var currentdate = new Date(LinkMyPet.collarInfo.CreatedAt).getDay()

var tempAmount =  parseInt(LinkMyPet.collarInfo.Temperature, 10);
if(minute%30 > 0 && tempAmount > 30 || (currentdate != runday) )
  Sms.sendMeText.skip()

// ================================================================================

// Applet ID: xayYXS9c-text-me-when-my-pet-s-link-needs-to-be-charged
var minute = Meta.triggerTime.minute()
var minuteString = minute.toString()
var runday = Meta.triggerTime.day()
var currentdate = new Date(LinkMyPet.collarInfo.CreatedAt).getDay()

var batteryAmount =  parseInt(LinkMyPet.collarInfo.Battery, 10);
if(minute%30 > 0 && batteryAmount < 100 || (currentdate != runday) )
  Sms.sendMeText.skip()

// ================================================================================

// Applet ID: K9nqvZHL-buy-stock-when-updraft-algorithm-identifies-uptrend
var direction = Updraft.signalTrigger.TrendDirection
if (direction != "Buy") {
  Alpaca.placeMarketOrder.skip();
}

// ================================================================================

// Applet ID: RF8hpSrK-sell-stock-when-updraft-algorithm-identifies-downtrend
var direction = Updraft.signalTrigger.TrendDirection;
if(direction != 'Down') {
  Alpaca.placeMarketOrder.skip();
}

// ================================================================================

// Applet ID: mSJYGKb6-set-philips-hue-color-when-updraft-identifies-uptrend-in-price
var direction = Updraft.signalTrigger.TrendDirection;
if(direction != 'Up') {
  Hue.setColorAllHue.skip();
}

// ================================================================================

// Applet ID: jeKYXNfa-set-philips-hue-color-when-updraft-identifies-downtrend-in-price
var direction = Updraft.signalTrigger.TrendDirection;
if(direction != 'Down') {
  Hue.setColorAllHue.skip();
}

// ================================================================================

// Applet ID: ZruKTYEe-round-up
const decimal = parseFloat(Roostermoney.cardSpend.SpendAmountDecimal);
const rounded = Math.ceil(decimal * 10) / 10;
const roundUp10p = ((rounded * 100) - (decimal * 100)) / 100;
Roostermoney.transfer.setAmount(`${roundUp10p}`);

// ================================================================================

// Applet ID: jhwvtsaS-reverse-1p-savings-challenge
const today = Meta.currentUserTime;

// How many days are there this year?
const days_in_year = today.isLeapYear() ? 366 : 365

const day_of_year = today.format('DDD');

// Figure out how many days are left in the year
const days_left_in_the_year = days_in_year-parseInt(day_of_year); 

// Move to pot the number of days left in the year + 1 (so that 1st of Jan is £3.65 and 31st December is 1p)
// Divide by 100 for pence
const amount = (days_left_in_the_year+1) / 100;

Monzo.potDeposit.setAmount(amount.toFixed(2));

// ================================================================================

// Applet ID: XP2TDZQx-when-ring-detects-a-motion-at-night-switch-the-hue-light-on
let sunrise = moment(Weather.currentWeather[0].SunriseAt);

let sunset = moment(Weather.currentWeather[0].SunsetAt);

let currentTime = Meta.currentUserTime;

let afterSunrise = currentTime.isAfter(sunrise);

let beforeSunrise = currentTime.isBefore(sunrise) ;

let afterSunset = currentTime.isAfter(sunset);

let beforeSunset = currentTime.isBefore(sunset);

if (afterSunrise && beforeSunset) {
Hue.turnOnAllHue.skip("Won't turn on the lights while the sun is still up - skipping.")
}

// ================================================================================

// Applet ID: wT8Pmb4R-welcome-home-with-sonos-and-lifx
if (Date.parse(Meta.currentUserTime.utc().format()) < Date.parse(Weather.currentWeather[0].SunsetAt)) {
Lifx.turnOn.skip();
}

// ================================================================================

// Applet ID: A8vwSAns-get-a-notification-and-change-my-hue-light-to-blue-if-it-s-raining-at-my-commute-destination
let currentHour = Meta.currentUserTime.hour();
var day = Meta.currentUserTime.weekday();

if (currentHour < 5 || currentHour >= 9) {
  Hue.setColorAllHue.skip()
  IfNotifications.sendNotification.skip();
}
 else if (day == 0) {
  // sunday
  Hue.setColorAllHue.skip()
  IfNotifications.sendNotification.skip();
} 
 else if (day == 6) {
  // saturday
 Hue.setColorAllHue.skip()
 IfNotifications.sendNotification.skip();
}

// ================================================================================

// Applet ID: F5Gted8w-green-light-signal
var co2Index = GreenLightSignal.co2Level.Co2Index 

if (co2Index === "low" || co2Index === "very low") {​​​​

  Lifx.color.setAdvancedOptions('color: #00e600; brightness: 1; transition_duration: 0')

}​​​​ else {​​​​

  Lifx.color.setAdvancedOptions('color: #ffffff; brightness: 0; transition_duration: 0')

}​​​​

// ================================================================================

// Applet ID: qz9GC6Ab-start-playback-every-time-august-lock-is-unlocked-between-a-certain-time
let currentHour = Meta.currentUserTime.hour();

if (currentHour < 16 || currentHour >= 19) {
Spotify.startPlayback.skip();
}
 // Update 16 and 19 to change the time window that this applet will run based on a 24 hour clock, eg 9 for 9 am and 21 for 9 pm

// ================================================================================

// Applet ID: DpAufPXD-if-boundary-alarm-is-disarmed-during-night-time-turn-on-philips-hue-lights
var season = Meta.currentUserTime.month();
// By month:     J   F   M   A   M   J   J   A   S   O   N   D
var sunrises = [ 9,  8,  7,  7,  6,  5,  5,  6,  7,  8,  8,  9 ];
var sunsets  = [ 15, 16, 17, 19, 20, 21, 21, 20, 19, 18, 16, 15 ];

var hour = Meta.currentUserTime.hour();

// If daylight
if (hour >= sunrises[season] && hour <= sunsets[season]) {
  Hue.turnOnAllHue.skip();
}

// ================================================================================

// Applet ID: ctwRNZBc-resume-roomba-when-your-zoom-call-ends
var robot = Irobot.getCurrentStatus[0].CurrentStatus;

if (robot == 'running') {
  Irobot.resumeRobot.skip()
} else if (robot == 'stopped') {
  Irobot.resumeRobot.skip()
} else if (robot == 'stuck') {
  Irobot.resumeRobot.skip()
} else if (robot == 'docking') {
  Irobot.resumeRobot.skip()
} else if (robot == 'mid_mission_charging') {
 Irobot.resumeRobot.skip() 
} else if (robot == 'charging') {
 Irobot.resumeRobot.skip()
}

// ================================================================================

// Applet ID: Gu8FmCg7-the-i-don-t-care-where-we-go-for-dinner-button
let filteredBusinesses = Yelp.searchBusiness.filter(business => parseFloat(business.BusinessRating) > 3)
let index = Math.floor((Math.random() * filteredBusinesses.length))
let selection = filteredBusinesses[index]
IfNotifications.sendNotification.setMessage(`Your randomly selected restaurant is: ${selection.BusinessName} located at ${selection.BusinessAddress}`)

// ================================================================================

// Applet ID: USHi2rEs-the-i-don-t-care-where-we-go-for-dinner-button
let filteredBusinesses = Yelp.searchBusiness.filter(business => parseFloat(business.BusinessRating) > 3)
let index = Math.floor((Math.random() * filteredBusinesses.length))
let selection = filteredBusinesses[index]

IfNotifications.sendRichNotification.setImageUrl(selection.BusinessImageUrl)
IfNotifications.sendRichNotification.setLinkUrl(selection.BusinessImageUrl)
IfNotifications.sendRichNotification.setMessage(`Your randomly selected restaurant is: ${selection.BusinessName} located at ${selection.BusinessAddress}`)

// ================================================================================

// Applet ID: AxJSC34d-tweet-your-most-watched-movies-every-week
const watchedMovies = Trakt.mostWatchedMovies.slice(0,9)
let tweet = "My top 10 most watched movies: <br/>"

watchedMovies.forEach((movie, index) => {
  tweet += `${index+1}) ${movie.MovieTitle} (${movie.MovieYear})<br/>`
})

Twitter.postNewTweet.setTweet(tweet)

// ================================================================================

// Applet ID: dfPtWnh6-recommend-a-random-movie-to-watch-today
let index = Math.floor((Math.random() * Trakt.recommendedMovies.length))
let selection = Trakt.recommendedMovies[index]

if (selection.MovieTrailer) {
  IfNotifications.sendRichNotification.setMessage(`Your randomly selected movie is: ${selection.MovieTitle} (${selection.MovieYear}). Click to see the trailer`)
  IfNotifications.sendRichNotification.setLinkUrl(selection.MovieTrailer)
} else {
  IfNotifications.sendRichNotification.setMessage(`Your randomly selected movie is: ${selection.MovieTitle} (${selection.MovieYear}).`)
}

// ================================================================================

// Applet ID: jUy5if7H-saturday-movie-night-recommendations-with-samsung-smartthings-and-trackt
var Day = Meta.currentUserTime.day()
var Hour = Meta.currentUserTime.hour()
let optionOne = Math.floor((Math.random() * Trakt.recommendedMovies.length))
let optionTwo = Math.floor((Math.random() * Trakt.recommendedMovies.length))
let optionThree = Math.floor((Math.random() * Trakt.recommendedMovies.length))
if (Day != 6) {
  IfNotifications.sendRichNotification.skip()
} else if (Hour < 17) {
  IfNotifications.sendRichNotification.skip()
} else if (Hour >= 17) {
IfNotifications.sendRichNotification.setMessage(`Ready for movie night? here are three movies to pick from: ${Trakt.recommendedMovies[optionOne].MovieTitle}, ${Trakt.recommendedMovies[optionTwo].MovieTitle}, or ${Trakt.recommendedMovies[optionThree].MovieTitle}`)
}

// ================================================================================

// Applet ID: B2vbPFp3-use-trakt-to-follow-discussions-about-your-favorite-shows-on-twitter
IfNotifications.sendRichNotification.setLinkUrl(`https://twitter.com/search?q=${encodeURIComponent(Trakt.watchedEpisode.ShowTitle)}%20${encodeURIComponent(Trakt.watchedEpisode.EpisodeTitle)}`)
IfNotifications.sendRichNotification.setTitle(`Keep up with the latest discussions about ${Trakt.watchedEpisode.ShowTitle}`)
IfNotifications.sendRichNotification.setMessage(`You just watched ${Trakt.watchedEpisode.ShowTitle} - ${Trakt.watchedEpisode.EpisodeTitle} S${Trakt.watchedEpisode.EpisodeSeason} E${Trakt.watchedEpisode.EpisodeNumber} press this notification to check out discussion about the episode on Twitter!`)

// ================================================================================

// Applet ID: LehBkfry-recommend-a-random-tv-show-to-watch-today
let index = Math.floor((Math.random() * Trakt.recommendedShows.length))
let selection = Trakt.recommendedShows[index]

if (selection.Trailer) {
  IfNotifications.sendRichNotification.setMessage(`Your randomly selected show is: ${selection.Title} (${selection.Year}). Click to see the trailer`)
  IfNotifications.sendRichNotification.setLinkUrl(selection.Trailer)
} else {
  IfNotifications.sendRichNotification.setMessage(`Your randomly selected show is: ${selection.Title} (${selection.Year}).`)
}

// ================================================================================

// Applet ID: VDdNBmiE-get-a-notification-when-the-iss-passes-over-your-house-but-only-if-it-is-clear-skies-and-after-dark
let weather = Weather.currentWeather[0].CurrentCondition.toLowerCase();
let notClear = ((weather.indexOf('sunny') === -1) && (weather.indexOf('clear') === -1) && (weather.indexOf('fair') === -1));
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;
let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);
if (notClear) {
  IfNotifications.sendNotification.skip(`ISS passed overhead but you may not see it because it's ${weather}`);
} else if
 (afterSunrise && beforeSunset) {
   IfNotifications.sendNotification.skip(`ISS passes overhead but the sun is up so you won't spot it`);
}

// ================================================================================

// Applet ID: KbuJ7DUF-relax-after-work-on-mondays
var day = Meta.currentUserTime.day()
var hour = Meta.currentUserTime.hour()
let index = Math.floor((Math.random() * Trakt.recommendedShows.length))
if (day != 1) {
  IfNotifications.sendRichNotification.skip()
} 
else if (hour > 16 && hour < 19) {
IfNotifications.sendRichNotification.setLinkUrl(Trakt.recommendedShows[index].Trailer)
IfNotifications.sendRichNotification.setTitle(`You made it through the work day!!`)
IfNotifications.sendRichNotification.setMessage(`Put your feet up and relax with ${Trakt.recommendedShows[index].Title}!`)
}

// ================================================================================

// Applet ID: Cfyt6Ye9-turn-on-my-hue-lights-when-i-arrive-home-unless-it-s-still-light-outside
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;
let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);
 if (afterSunrise && beforeSunset) {
   Hue.turnOnAllHue.skip(`Its still daytime so we're leaving the lights off`);
}

// ================================================================================

// Applet ID: YG5HSLvK-get-a-daily-recap-on-slack-of-all-my-google-tasks-due-today
Slack.postToChannel.setTitle(":inbox_tray: Tasks for today")

let message = "";
let today = Meta.currentUserTime;

GoogleTasks.listAllTasks.forEach(task => {
  let task_due = moment(task.Due);
  if (today.isSame(task_due, 'day')) {
    message = message + `:black_square_button: *${task.Title}*\n_Notes:_ ${task.Notes}\n\n`;
  }
})

if (GoogleTasks.listAllTasks.length === 0) {
    Slack.postToChannel.skip();
}

if (message.length === 0) {
  message = "No tasks are due today :party:"
}

Slack.postToChannel.setMessage(message);

// ================================================================================

// Applet ID: E6Yg7jzH-turn-on-the-lights-when-you-get-home-unless-it-s-sunny-outside
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;
let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);
 if (afterSunrise && beforeSunset) {
   Yeelight.onOff.skip(`Its still daytime so we're leaving the lights off`);
}

// ================================================================================

// Applet ID: W4XV9hAC-turn-on-my-govee-lights-when-i-get-home-unless-it-s-sunny-outside
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;
let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);
 if (afterSunrise && beforeSunset) {
   Govee.lightBrightness.skip(`Its still daytime so we're leaving the lights off`);
}

// ================================================================================

// Applet ID: bpGsvH5n-turn-on-the-lights-when-you-arrive-home-unless-it-s-bright-outside
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;
let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);
 if (afterSunrise && beforeSunset) {
   Magichue.poweron.skip(`Its still daytime so we're leaving the lights off`);
}

// ================================================================================

// Applet ID: DAYt2uRg-turn-on-your-lights-when-you-arrive-home-unless-it-s-sunny-outside
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;
let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);
 if (afterSunrise && beforeSunset) {
   Kasa.turnOn.skip(`Its still daytime so we're leaving the lights off`);
}

// ================================================================================

// Applet ID: ZyHa8swf-turn-on-the-light-when-i-get-home-unless-it-s-sunny-outside
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;
let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);
 if (afterSunrise && beforeSunset) {
   Wiz.turnOn.skip(`Its still daytime so we're leaving the lights off`);
}

// ================================================================================

// Applet ID: HwRbYCd9-turn-on-lights-when-i-am-home-unless-it-s-sunny-outside
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;
let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);
 if (afterSunrise && beforeSunset) {
   Wyzecam.lightTurnOn.skip(`Its still daytime so we're leaving the lights off`);
}

// ================================================================================

// Applet ID: tHyZEQcA-post-your-notes-as-tweets
var htmlContent = Notebook.newTextNotecardInNotebook.NotecardHtmlContent;
var text = htmlContent.replace(/<\/?[^>]+>/gi, " ");
Twitter.postNewTweet.setTweet(text);

// ================================================================================

// Applet ID: LkmnwNAE-increase-the-cooling-temperature-of-your-home-during-on-peak-hours
const time_zone_offset = Number(Bluelink.deviceState[0].TimezoneOffset);
const dst = Number(Bluelink.deviceState[0].DST);

const offset = time_zone_offset + dst;

const current_device_time = moment.utc(moment()).utcOffset(offset);

const current_hour = current_device_time.hour();
const start_hour = Number(Bluelink.onPeakHours[0].StartHour);
const end_hour = Number(Bluelink.onPeakHours[0].EndHour);

// At 8 A.M. (the start of on-peak hours) modify the heating point
if (current_hour !== start_hour) {
  Bluelink.cool.skip(`This action will run only once at ${start_hour}`);
}

// At 10 P.M. hold status will be disabled and revert the heating point to the one before on-peak hours
if (current_hour !== end_hour) {
  Bluelink.holdStatus.skip(`This action will run only once at ${end_hour}`);
}

// ================================================================================

// Applet ID: HuRmtzPM-decrease-the-heating-temperature-of-your-home-during-on-peak-hours
const time_zone_offset = Number(Bluelink.deviceState[0].TimezoneOffset);
const dst = Number(Bluelink.deviceState[0].DST);

const offset = time_zone_offset + dst;

const current_device_time = moment.utc(moment()).utcOffset(offset);

const current_hour = current_device_time.hour();
const start_hour = Number(Bluelink.onPeakHours[0].StartHour);
const end_hour = Number(Bluelink.onPeakHours[0].EndHour);

// At 8 A.M. (the start of on-peak hours) modify the heating point
if (current_hour !== start_hour) {
  Bluelink.heat.skip(`This action will run only once at ${start_hour}`);
}

// At 10 P.M. hold status will be disabled and revert the heating point to the one before on-peak hours
if (current_hour !== end_hour) {
  Bluelink.holdStatus.skip(`This action will run only once at ${end_hour}`);
}

// ================================================================================

// Applet ID: AKRcjpSV-start-watering-a-zone-when-you-wyze-cam-detects-motion-at-night
let currentHour = Meta.currentUserTime.hour();

if ( currentHour >= 5 && currentHour < 22 ) {
  RachioIro.startZone.skip();
}

// ================================================================================

// Applet ID: kjpeGty2-verify-and-unsubscribe-bad-email-addresses-in-mailchimp-with-tuxmailer
if(Tuxmailer.emailValidate[0].IsEmailValid !== 'invalid'){
  Mailchimp.unsubscribeEmailAddress.skip();
}

// ================================================================================

// Applet ID: c5ifpdsU-validate-mailchimp-new-subscriber-before-sending-to-surveymonkey
if(Tuxmailer.emailValidate[0].IsEmailValid === 'invalid'){
  Surveymonkey.addNewContact.skip();
}

// ================================================================================

// Applet ID: LnKVpzAJ-validate-mailchimp-new-subscriber-before-sending-to-google-contacts
if(Tuxmailer.emailValidate[0].IsEmailValid === 'invalid'){
  GoogleContacts.createNewContact.skip();
}

// ================================================================================

// Applet ID: qQgCdhDX-validate-new-contact-that-is-added-in-group-of-google-contacts-before-sending-to-mailchimp
if(Tuxmailer.emailValidate[0].IsEmailValid === 'invalid'){
  Mailchimp.addNewSubscriber.skip();
}

// ================================================================================

// Applet ID: xNazfrX2-send-door-open-notification-only-after-hours-before-7am-and-after-8pm
var hour     = Meta.currentUserTime.hour();
if(hour>7 || hour<20)Pushover.send.skip();

// ================================================================================

// Applet ID: Zgr5xGbE-send-me-an-ios-reminder-to-drink-water-two-hours-after-i-make-coffee
var reminderTime = Meta.triggerTime.add(2, 'h');
IosReminders.createReminderIosReminders.setAlarmDate(reminderTime.format("M/DD/YYYY") + " at " + reminderTime.format("h:mm A"))

// ================================================================================

// Applet ID: zETn5sRk-turn-on-a-room-s-lifx-lights-when-your-roomba-starts-cleaning-that-room
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;

let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);

if (afterSunrise && beforeSunset) {
   Lifx.turnOn.skip(`It's still light out, skipping action`)
}

// ================================================================================

// Applet ID: W2hrBUpD-turn-off-a-room-s-lifx-lights-when-roomba-finishes-cleaning-that-room
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;

let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);

if (afterSunrise && beforeSunset) {
   Lifx.turnOff.skip(`It's still light out, skipping action`)
}

// ================================================================================

// Applet ID: XF4ngKrp-turn-on-a-room-s-hue-light-when-your-roomba-starts-cleaning-that-room
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;

let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);

if (afterSunrise && beforeSunset) {
   Hue.turnOnAllHue.skip(`It's still light out, skipping action`)
}

// ================================================================================

// Applet ID: qsQxhaJL-turn-off-a-room-s-hue-light-when-roomba-finishes-cleaning-that-room
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;

let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);

if (afterSunrise && beforeSunset) {
   Hue.turnOffAllHue.skip(`It's still light out, skipping action`)
}

// ================================================================================

// Applet ID: RC4akW6P-turn-off-a-room-s-yeelight-light-when-roomba-finishes-cleaning-that-room
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;

let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);

if (afterSunrise && beforeSunset) {
   Yeelight.onOff.skip(`It's still light out, skipping action`)
}

// ================================================================================

// Applet ID: Dvn7ZqSg-turn-on-a-room-s-wyze-bulb-when-your-roomba-starts-cleaning-that-room
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;

let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);

if (afterSunrise && beforeSunset) {
   Wyzecam.lightTurnOn.skip(`It's still light out, skipping action`)
}

// ================================================================================

// Applet ID: PjrZEemu-turn-off-a-room-s-wyze-bulb-when-roomba-finishes-cleaning-that-room
let sunrise = moment(Weather.currentWeather[0].SunriseAt);
let sunset = moment(Weather.currentWeather[0].SunsetAt);
let currentTime = Meta.currentUserTime;

let afterSunrise = currentTime.isAfter(sunrise);
let beforeSunset = currentTime.isBefore(sunset);

if (afterSunrise && beforeSunset) {
   Wyzecam.lightTurnOff.skip(`It's still light out, skipping action`)
}

// ================================================================================

// Applet ID: iyrWnQME-add-newly-created-livewebinar-meeting-to-your-google-calendar
var date_format = 'MMMM DD, YYYY [at] hh:mmA';


var input_StartTime =parseInt(Livewebinar.widgetCreate.StartDate)*1000
var date_starttime = moment(input_StartTime)

var date_endtime = moment(date_starttime)
date_endtime.add(parseInt(Livewebinar.widgetCreate.Duration),'minutes');

GoogleCalendar.addDetailedEvent.setStartTime(date_starttime.format(date_format));
GoogleCalendar.addDetailedEvent.setEndTime(date_endtime.format(date_format));

// ================================================================================

// Applet ID: mvhnURrH-adjust-wemo-humidifier-with-temp-stick-reading
const humidity = parseInt(Tempstick.temperatureAndHumidityReadings.Humidity);

if (humidity < 50) {
  // if humidity less than 50% put humidifier on max
  WemoHumidifier.attributeHumidifierModeChange.setSubType('5');
} else if (humidity > 80) {
  // if humidity greater than 80% put humidifier on min
  WemoHumidifier.attributeHumidifierModeChange.setSubType('1');
} else {
  // put the humidifier on medium
  WemoHumidifier.attributeHumidifierModeChange.setSubType('1');
}

// ================================================================================

// Applet ID: rvb56ZcT-set-philips-hue-light-based-on-temp-stick-reading
const temp = parseFloat(Tempstick.temperatureAndHumidityReadings.TempF);

if(temp > 100) {
  // if temperature is over 100 degree fahrenheit, turn red
  Hue.setColorAllHue.setColor("red");
} else {
  // else white for normal
  Hue.setColorAllHue.setColor("white");
}

// ================================================================================

// Applet ID: pkjYbhxZ-if-new-tweet-by-specific-user-nord_finance-then-send-a-rich-notification-from-the-ifttt-app
// Add your code here. All actions will run unless you explicitly skip them.
// Quick tips!
// Auto-complete is on. Start typing to see ingredient options.
// Hover over any ingredient to see the variable type and an example.
// TypeScript v2.92
let str=Twitter.newTweetByUser.Text;
let searchTerms=["keyword1","keyword2","so on"];
let foundOne=0;
if(searchTerms.some(function(v){return str.indexOf(v)>=0;})){
  foundOne=1;
}

if( foundOne==0){
  IfNotifications.sendRichNotification.skip();

}

// ================================================================================

// Applet ID: XNJawYDL-automatically-get-a-notification-sent-to-your-phone-when-nfl-draft-updates-are-posted
let ingredient = EspnNews.newPostOnEspnInTopHeadlines2192a89.EntryTitle;
let searchTerm = 'keyword';

if (ingredient.indexOf(searchTerm) !== -1) {
  // run the action
} else {
  IfNotifications.sendNotification.skip();
}

// ================================================================================

// Applet ID: DpnFvQfa-toggle-ringtone-volume-for-work-hours
let day = Meta.currentUserTime.day();

if (day === 6 || day == 7) {
  AndroidDevice.setDeviceVolume.skip();
}

let currentHour = Meta.currentUserTime.hour();

if (currentHour >= 8 && currentHour < 5) {
  // run the action
} else {
  AndroidDevice.setDeviceVolume.setVolume("100");
}

// ================================================================================

// Applet ID: zMhBr8Eg-send-all-golden-state-warriors-related-news-to-me-on-sms
let ingredient = EspnNews.newPostOnEspnInTopHeadlines2192a89C63ede6.EntryContent;
let searchTerm = 'golden state';

if (ingredient.indexOf(searchTerm) !== -1) {
  // run the action
} else {
  Sms.sendMeText.skip();
}

// ================================================================================

// Applet ID: YXZAkSLm-reply-to-google-my-business-reviews-with-custom-responses-based-on-the-star-rating
let score = GoogleMyBusiness.newReview.StarRating;


if (score == "FIVE" || score == "FOUR"){
  GoogleMyBusiness.createReply.setComment("Thank you for your amazing review! We're delighted that you had a positive experience with us. If you could kindly share your feedback with others, we would greatly appreciate it.");
}
else if(score == "THREE"){
GoogleMyBusiness.createReply.setComment("Thank you for taking the time to leave us a review. We appreciate your feedback and are glad to hear about your experience. If there's anything we can do to improve and make it a 5-star experience next time, please let us know. We value your input and look forward to serving you better in the future.");
}
else if(score =="TWO" || score=="ONE" || score == "ZERO"){
GoogleMyBusiness.createReply.setComment("Thank you for providing your review. We apologize for any inconvenience or disappointment you may have experienced. We take your feedback seriously and would appreciate the opportunity to address your concerns directly. Please reach out to our customer support team so that we can work towards resolving the issue and ensuring your satisfaction.");
}
else {
   GoogleMyBusiness.createReply.setComment("The score was " + score);
   
   //Do what's in the action field and skip all of this
}

// ================================================================================

// Applet ID: qNht7WcB-get-sms-messages-for-1-2-star-google-my-business-reviews
let score = GoogleMyBusiness.newReview.StarRating;

if (score == "FIVE" || score == "FOUR" || score == "THREE"){
  Sms.sendMeText.skip()
  // Skip sending the text because the review was good
}

// ================================================================================

// Applet ID: rLhDwct2-take-on-the-12-mon-days-before-christmas-savings-challenge
const today = Meta.currentUserTime

if (today.isBefore('2023-10-01') || today.isAfter('2023-12-20')) {
  Monzo.potDeposit.skip('Skipping the action today - the savings challenge runs on Mondays from Oct 2 until Dec 18')
}

// ================================================================================

// Applet ID: X9qsyp6r-only-turn-on-my-midea-ac-to-cool-my-home-during-off-peak-hours-to-save-energy
let currentHour = Meta.currentUserTime.hour();

if (currentHour > 16 || currentHour < 21) {
  MSmartAC.control9279b8f29b9761e0411f62a8cb464922ACPower.skip(`It's peak demand, only running before 4pm or after 9pm to save you energy.`);
    // You can pass a message to skip() and it will be recorded in the Applet's
    // activity feed when an action is skipped. This is useful for debugging.
}

// ================================================================================

// Applet ID: sCfAzk3L-if-there-s-a-calendar-event-tomorrow-run-a-recipe
// Check if the query returned any results
if (GoogleCalendar.listEventsForDate.length > 0) {
  // Run the recipe
} else {
  // Skip the recipe
  Heatmiser.runRecipe.skip();
}

// ================================================================================

// Applet ID: EC9i7xuG-auto-save-discover-weekly-playlist-is-performed-on-sunday-the-day-before-new-songs-arrive
let day = Meta.currentUserTime.day();

if (day === 7) {
  // run the action
} else {
  Spotify.addATrackToAPlaylist.skip();
}

// ================================================================================

// Applet ID: ewMG7BUC-send-an-email-alert-about-stocks-and-cryptocurrency-posted-on-cnbc
let str = Cnbc.newPostOnCnbcInTopNews7ad21dd56f27e9E5afe262a50482E1bda3bC8f09c6D4c4e10C12c6e38938af0.EntryTitle;
let searchTerm1 = 'Stock Prices';
let searchTerm2 = 'Cryptocurrency';

if (str.indexOf(searchTerm1) === -1 && str.indexOf(searchTerm2) === -1) {
  Email.sendMeEmail.skip();
}

// ================================================================================

// Applet ID: zKizskxZ-turn-on-the-aircon-during-specified-times-in-summer
let theseMonths = Meta.currentUserTime.month(); // Get the current month

// Check if the month is between June (6) and August (8), inclusive
if (theseMonths < 6 && theseMonths > 8) { 
   ATLANTICCozytouch.launchActionGroup.skip();
};

// ================================================================================

// Applet ID: Bbmd6UHi-turn-on-dehumidifier-during-specified-times-in-summer
let theseMonths = Meta.currentUserTime.month(); // Get the current month

// Check if the month is between June (6) and August (8), inclusive
if (theseMonths < 6 && theseMonths > 8) { 
   CHRemoteA1.controlA1Power.skip();
};
