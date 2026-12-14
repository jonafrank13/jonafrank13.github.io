<template>
  <q-page class="flex content-center flex-center contact-page q-py-md q-px-xl">
    <div class="content text-center" :class="$q.dark.isActive ? 'bg-primary' : ''">
      <h1 class="text-h4 full-width text-accent text-bold q-mt-sm q-mb-lg">About You</h1>
      <template v-if="loaded">
        <!-- INTRO -->
        <p v-if="geo">
          Hi visitor, You seem to be accessing my website from the ip address 📡
          <i>{{ geo.ip }}</i
          ><span v-if="geo.org"
            >, your internet service provider is <i>{{ geo.org }}</i></span
          ><span v-if="geo.asn">&nbsp;(<i>{{ geo.asn }}</i>)</span>
        </p>
        <p v-if="userData.device?.brand || userData.client?.name">
          I see that you are using a
          <i>{{ userData.device?.brand }}&nbsp;{{ userData.device?.type }}</i
          >&nbsp;💻&nbsp;specifically a <i>{{ userData.client?.name }}</i> browser 🌐 ,
          which is on version 🚥<i>{{ userData.client?.version }}</i>
        </p>
        <p v-if="userData.os?.name">
          Your OS 💿 seems to be <i>{{ userData.os?.name }}</i
          >, which is on version 🚥<i>{{ userData.os?.version }}</i
          >&nbsp;<span v-if="userData.memory"
            >having at least <i>{{ userData.memory }} GB</i> of RAM</span
          >
        </p>
        <p v-if="device.hints && (device.hints.browser || device.hints.platformLabel)">
          Digging deeper, your browser quietly admits it is really
          <i>{{ device.hints.browser }}</i
          ><span v-if="device.hints.platformLabel">
            running on <i>{{ device.hints.platformLabel }}</i></span
          ><span v-if="device.hints.cpu">
            with a<span v-if="device.hints.bitness">&nbsp;<i>{{ device.hints.bitness }}-bit</i></span
            >&nbsp;<i>{{ device.hints.cpu }}</i> processor 🔬</span
          ><span v-if="device.hints.model">, device model <i>{{ device.hints.model }}</i></span>
        </p>
        <p v-if="privacy.brave">
          Your browser says it is Chrome, but it is actually <i>Brave</i> 🦁
        </p>
        <p v-if="geo && geo.region">
          I sense that you are currently at &nbsp;🌎<i>{{ geo.latitude }}&#176;</i>
          latitude and&nbsp;🌎<i>{{ geo.longitude }}&#176;</i> longitude, which is
          around 🗺️<i>{{ geo.city }},</i>&nbsp;<i>{{ geo.region }},</i>&nbsp;<i
            >{{ geo.country_name }}</i
          >&nbsp;{{ geo.flag }}<span v-if="geo.postal">
            with the 🏙 zipcode <i>{{ geo.postal }}</i></span
          ><span
            v-if="around.locality?.locality && around.locality.locality !== geo.city"
            >, more precisely somewhere near <i>{{ around.locality.locality }}</i> 📍</span
          >
        </p>
        <p>
          It's <i>{{ localTimeString }}</i> for you right now, {{ hourRemark }}
        </p>

        <!-- LIVE BEHAVIOUR -->
        <h2 class="section-title">🧭 What you're doing right now</h2>
        <p>
          You've been on this page for <i>{{ formatDuration(behaviour.elapsed) }}</i> ⏳<span
            v-if="behaviour.visits > 1"
            >, and this is your <i>{{ ordinal(behaviour.visits) }}</i> visit to this page.
            Your last one was <i>{{ relativeTime(behaviour.lastVisit) }}</i></span
          ><span v-else>, and this looks like your first visit here 👋</span>
        </p>
        <p>
          Your {{ userData.pointerType === "touch" ? "finger" : "cursor" }} has travelled
          <i>{{ behaviour.distancePx.toLocaleString() }} px</i> (about
          <i>{{ formatPhysicalDistance(behaviour.distancePx) }}</i>) 🖱️, and you've
          {{ userData.pointerType === "touch" ? "tapped" : "clicked" }}
          <i>{{ behaviour.clicks }}</i> time{{ behaviour.clicks !== 1 ? "s" : "" }}
        </p>
        <p>
          You've seen <i>{{ behaviour.maxScroll }}%</i> of this page so far 📜 and pressed
          <i>{{ behaviour.keypresses }}</i> key{{ behaviour.keypresses !== 1 ? "s" : "" }} ⌨️
        </p>
        <p v-if="behaviour.tabSwitches">
          You've switched away from this tab <i>{{ behaviour.tabSwitches }}</i> time{{
            behaviour.tabSwitches !== 1 ? "s" : ""
          }}
          👀, spending <i>{{ formatDuration(Math.round(behaviour.awayMs / 1000)) }}</i>
          elsewhere
        </p>
        <p v-else>
          You haven't left this tab yet 👀. Try switching away and coming back
        </p>
        <p v-if="behaviour.idleSeconds >= 10">
          You've been idle for <i>{{ formatDuration(behaviour.idleSeconds) }}</i> 😴
        </p>
        <p v-if="behaviour.lastCopyLength">
          You just copied <i>{{ behaviour.lastCopyLength }}</i> character{{
            behaviour.lastCopyLength !== 1 ? "s" : ""
          }}
          from this page ✂️
        </p>

        <!-- DEVICE -->
        <h2 class="section-title">🖥️ Your device</h2>
        <p>
          Your device's screen ↕️ height is <i>{{ userData.height }}</i
          >&nbsp;pixels and screen ↔️ width is <i>{{ userData.width }}</i
          >&nbsp;pixels,
          <span v-if="userData.mode">
            Your device is currently in the <i>{{ userData.mode }}</i
            >&nbsp;{{ userData.mode === "landscape" ? "🖥" : "📱" }}&nbsp;mode</span
          ><span v-if="userData.angle">
            and seems to be tilted at a <i>{{ userData.angle }}&#176;</i>angle</span
          >
        </p>
        <p v-if="userData.orientation">
          Your device's current orientation is x:&nbsp;<i>{{
            userData.orientation.alpha
          }}</i
          >&nbsp;y:&nbsp;<i>{{ userData.orientation.beta }}</i
          >&nbsp;z:&nbsp;<i>{{ userData.orientation.gamma }}</i>
        </p>
        <p v-if="userData.battery">
          <span
            >Your battery 🔋 seems to be having
            <i>{{ Math.round(userData.battery.level * 100) }}%</i>&nbsp;charge and is
            currently 🔌&nbsp;<i
              ><span v-if="!userData.battery.charging">not&nbsp;</span>charging</i
            ></span
          >
        </p>
        <p v-if="userData.cpuCores">
          Your device has <i>{{ userData.cpuCores }}</i> logical CPU core{{
            userData.cpuCores > 1 ? "s" : ""
          }}
          🧠 available to the browser<span v-if="device.benchmark"
            >, and a quick math benchmark took <i>{{ device.benchmark.ms }} ms</i>, so
            your device is <i>{{ device.benchmark.label }}</i></span
          >
        </p>
        <p v-if="userData.pixelRatio">
          Your display has a pixel ratio of <i>{{ userData.pixelRatio }}x</i> 🖥️ —
          {{
            userData.pixelRatio >= 2
              ? "looks like a high-DPI / Retina display!"
              : "a standard resolution display"
          }}
        </p>
        <p v-if="userData.colorDepth">
          Your screen supports <i>{{ userData.colorDepth }}-bit</i> 🎨 color depth, with
          an available resolution of
          <i>{{ userData.availWidth }} × {{ userData.availHeight }}</i> pixels (excluding
          taskbar/dock)
        </p>
        <p v-if="device.display?.gamut">
          It covers the <i>{{ device.display.gamut }}</i> color gamut 🌈<span
            v-if="device.display.hdr !== null"
            >&nbsp;and <i>{{ device.display.hdr ? "supports" : "doesn't support" }}</i>
            HDR</span
          ><span v-if="device.display.multiScreen"
            >. You also have <i>more than one screen</i> connected 🖥️🖥️</span
          >
        </p>
        <p v-if="userData.pointerType">
          Your primary input device seems to be a <i>{{ userData.pointerType }}</i>
          {{
            userData.pointerType === "touch"
              ? "👆"
              : userData.pointerType === "pen"
              ? "✏️"
              : "🖱️"
          }}<span v-if="userData.canHover !== null"
            >, and your device
            <i>{{ userData.canHover ? "supports" : "does not support" }}</i>
            hovering</span
          >
        </p>
        <p
          v-if="userData.maxTouchPoints !== null && userData.maxTouchPoints !== undefined"
        >
          Your device supports up to <i>{{ userData.maxTouchPoints }}</i> simultaneous
          touch point{{ userData.maxTouchPoints !== 1 ? "s" : "" }} 🤚
        </p>
        <p v-if="device.scrollbarWidth !== null && device.scrollbarWidth !== undefined">
          <span v-if="device.scrollbarWidth === 0"
            >Your scrollbars are <i>overlay scrollbars</i> (0 px wide), which is typical
            of macOS and mobile devices 📏</span
          ><span v-else
            >Your scrollbars are <i>{{ device.scrollbarWidth }} px</i> wide and always
            visible, which is typical of Windows, Linux, or a Mac with a mouse plugged in
            📏</span
          >
        </p>
        <p v-if="userData.webglVendor || userData.webglRenderer">
          Your GPU 🎮 is reported as <i>{{ userData.webglRenderer }}</i> by
          <i>{{ userData.webglVendor }}</i
          ><span v-if="device.webgpu && (device.webgpu.vendor || device.webgpu.architecture)"
            >, and WebGPU describes it as <i>{{ device.webgpu.vendor }}</i
            ><span v-if="device.webgpu.architecture">
              <i>{{ device.webgpu.architecture }}</i> architecture</span
            ></span
          >
        </p>
        <p v-if="device.keyboard">
          Your keyboard layout ⌨️ is
          <i>{{ device.keyboard.name || "a layout starting with" }}</i
          ><span v-if="!device.keyboard.name">&nbsp;<i>{{ device.keyboard.keys }}</i></span>
        </p>
        <p v-if="device.fonts && device.fonts.detected.length">
          I found <i>{{ device.fonts.detected.length }}</i> of the
          {{ device.fonts.total }} fonts I looked for 🔤:
          <i>{{ device.fonts.detected.join(", ") }}</i
          ><span v-if="device.fonts.hints.length"
            >. That suggests you have <i>{{ device.fonts.hints.join(", ") }}</i></span
          >
        </p>
        <p v-if="device.voices">
          Your device has <i>{{ device.voices.count }}</i> text-to-speech voice{{
            device.voices.count !== 1 ? "s" : ""
          }}
          🗣️ covering <i>{{ device.voices.languages.length }}</i> language{{
            device.voices.languages.length !== 1 ? "s" : ""
          }}<span v-if="device.voices.sample.length">
            (such as <i>{{ device.voices.sample.join(", ") }}</i>)</span
          >
        </p>
        <p v-if="device.storage?.quota">
          This site may store up to <i>{{ formatBytes(device.storage.quota) }}</i> 💾 on
          your device, and is currently using
          <i>{{ formatBytes(device.storage.usage) }}</i>
        </p>
        <p v-if="userData.pageLoadTime">
          This page loaded in approximately <i>{{ userData.pageLoadTime }} ms</i> ⏱️ on
          your device
        </p>

        <!-- PREFERENCES -->
        <h2 class="section-title">⚙️ Your preferences</h2>
        <p v-if="userData.language">
          Your browser's primary language 🗣️ is set to <i>{{ userData.language }}</i
          ><span v-if="userData.languages && userData.languages.length > 1"
            >, and you also have <i>{{ userData.languages.slice(1).join(", ") }}</i> as
            fallback language{{ userData.languages.length > 2 ? "s" : "" }}</span
          >
        </p>
        <p v-if="userData.timezone">
          Your device's timezone 🕐 is <i>{{ userData.timezone }}</i>
        </p>
        <p>
          Your browser / device is set to&nbsp;<i>{{
            userData.darkMode ? "dark" : "light"
          }}</i
          >&nbsp;{{ userData.darkMode ? "🌚" : "🌞" }}&nbsp;mode
        </p>
        <p v-if="userData.reducedMotion !== null">
          You have <i>{{ userData.reducedMotion ? "enabled" : "not enabled" }}</i> the
          reduced motion ♿ accessibility preference
        </p>
        <p v-if="userData.highContrast !== null">
          You have <i>{{ userData.highContrast ? "enabled" : "not enabled" }}</i> the high
          contrast ⚡ accessibility preference
        </p>
        <p v-if="device.display?.reducedTransparency">
          You have asked your system to <i>reduce transparency</i> 🪟
        </p>
        <p v-if="device.display?.forcedColors">
          You are using a <i>forced colors</i> (high-contrast theme) mode 🎨
        </p>

        <!-- PRIVACY -->
        <h2 class="section-title">🕵️ Your privacy</h2>
        <p>
          <span v-if="privacy.incognito === true"
            >You seem to be browsing in an <i>incognito / private</i> window 🥷</span
          ><span v-else-if="privacy.incognito === false"
            >You seem to be browsing in a <i>normal (non-incognito)</i> window</span
          ><span v-else>I <i>couldn't tell</i> whether this is a private window 🤷</span>
        </p>
        <p v-if="userData.doNotTrack !== null || userData.gpc !== null">
          <span v-if="userData.doNotTrack !== null"
            >Your Do Not Track 🚫 preference is set to
            <i>{{
              userData.doNotTrack === "1"
                ? "enabled"
                : userData.doNotTrack === "0"
                ? "disabled"
                : "unspecified"
            }}</i></span
          ><span v-if="userData.gpc !== null"
            >{{ userData.doNotTrack !== null ? ", and" : "" }} Global Privacy Control is
            <i>{{ userData.gpc ? "on" : "off" }}</i></span
          >
        </p>
        <p>
          Cookies 🍪 are <i>{{ userData.cookiesEnabled ? "enabled" : "disabled" }}</i> in
          your browser
        </p>
        <p v-if="privacy.adBlocker !== null && privacy.adBlocker !== undefined">
          You <i>{{ privacy.adBlocker ? "are" : "don't seem to be" }}</i> using an ad
          blocker {{ privacy.adBlocker ? "🛡️" : "📢" }}
        </p>
        <p
          v-if="
            privacy.permissions &&
            (privacy.permissions.granted.length || privacy.permissions.denied.length)
          "
        >
          <span v-if="privacy.permissions.granted.length"
            >You've previously allowed this site to use your
            <i>{{ privacy.permissions.granted.join(", ") }}</i> ✅</span
          ><span v-if="privacy.permissions.granted.length && privacy.permissions.denied.length"
            >, and </span
          ><span v-if="privacy.permissions.denied.length"
            >{{ privacy.permissions.granted.length ? "you've" : "You've" }} blocked
            <i>{{ privacy.permissions.denied.join(", ") }}</i> ⛔</span
          >
        </p>
        <p v-if="userData.referrer">
          <span
            >You seem to have arrived here from the website 📣
            <i>{{ userData.referrer }}</i
            >&nbsp;</span
          >
        </p>
        <p v-if="userData.clipboard">
          <span
            >You seem to have the following content copied in your clipboard 📋 "<i
              class="ellipsis"
              >{{ userData.clipboard }}</i
            >"&nbsp;</span
          >
        </p>
        <p v-if="userData.canvasFingerprint">
          Your browser's unique canvas fingerprint 🖼️ hash is
          <i>{{ userData.canvasFingerprint }}</i
          ><span v-if="privacy.audioHash"
            >, and its audio fingerprint 🔊 is <i>{{ privacy.audioHash }}</i></span
          >
        </p>
        <p v-if="fingerprintId">
          Combining all of the above, your browser's fingerprint ID is
          <i>{{ fingerprintId }}</i> 🧬. Websites can recognise you by it even without
          cookies
        </p>

        <!-- CONNECTION -->
        <h2 class="section-title">🛡️ Your connection</h2>
        <p>
          Your browser reports that you are currently
          <i>{{ userData.isOnline ? "online 🟢" : "offline 🔴" }}</i>
        </p>
        <p v-if="userData.connection">
          <span
            >Your network speed 🏃🏾‍♂️ seems to be around
            <i>{{ userData.connection.downlink }}&nbsp;mbps ⚡️</i>&nbsp;which is
            effectively a&nbsp;<i>{{ userData.connection.effectiveType }}</i
            >&nbsp;connection 🔗</span
          ><span v-if="userData.connection.rtt"
            >, with a round-trip latency of about
            <i>{{ userData.connection.rtt }} ms</i></span
          ><span v-if="userData.connection.saveData"
            >. You have <i>data saver</i> switched on 💸</span
          >
        </p>
        <p v-if="net.cf">
          Your traffic reaches the internet through Cloudflare's
          <i>{{ net.cf.coloCity ? `${net.cf.coloCity} (${net.cf.colo})` : net.cf.colo }}</i>
          datacenter 🏢, over <i>{{ net.cf.http }}</i> and <i>{{ net.cf.tls }}</i
          ><span v-if="net.cf.postQuantum"
            >, with <i>post-quantum</i> key exchange 🔐 (<i>{{ net.cf.kex }}</i>)</span
          >
        </p>
        <p v-if="net.cf && net.cf.clockSkew !== null">
          <span v-if="Math.abs(net.cf.clockSkew) < 1"
            >Your device clock ⏰ is accurate, within
            <i>{{ Math.round(Math.abs(net.cf.clockSkew) * 1000) }} ms</i> of Cloudflare's</span
          ><span v-else
            >Your device clock ⏰ is
            <i>{{ Math.abs(net.cf.clockSkew).toFixed(1) }} s
              {{ net.cf.clockSkew > 0 ? "fast" : "slow" }}</i
            ></span
          >
        </p>
        <p v-if="net.cf?.warp">
          You're using <i>Cloudflare WARP</i> ({{ net.cf.warp }}) 🌀
        </p>
        <p v-if="net.cf?.gateway">
          Your traffic goes through a <i>Cloudflare Zero Trust gateway</i>, so this is
          probably a work device 🏢
        </p>
        <p v-if="net.ipv6">
          <span v-if="net.ipv6.hasIpv6"
            >You have <i>IPv6</i> connectivity 🌐 (<i class="ellipsis">{{ net.ipv6.ip }}</i
            >)</span
          ><span v-else>Your connection is <i>IPv4-only</i> 🌐</span>
        </p>
        <p v-if="net.dns">
          Your DNS lookups are answered by <i>{{ net.dns.ip }}</i>, run by
          <i>{{ net.dns.operator || "an unknown operator" }}</i> in
          <i>{{ net.dns.country }}</i> 📖<span v-if="net.dns.publicResolver"
            >, a public resolver from <i>{{ net.dns.publicResolver }}</i></span
          >
        </p>
        <p v-if="net.tls">
          Your browser's TLS setup is rated <i>{{ net.tls.rating }}</i> 🔒 by How's My SSL
          (<i>{{ net.tls.tlsVersion }}</i>, {{ net.tls.cipherCount }} cipher suites<span
            v-if="net.tls.insecureCiphers"
            >, <i>{{ net.tls.insecureCiphers }} insecure</i></span
          >)
        </p>
        <p v-if="net.webrtc && (net.webrtc.publicIps.length || net.webrtc.localIps.length)">
          <span v-if="net.webrtc.publicIps.length"
            >WebRTC 📞 sees your public IP as
            <i>{{ net.webrtc.publicIps.join(", ") }}</i></span
          ><span v-if="net.webrtc.publicIps.length && net.webrtc.localIps.length">, and </span
          ><span v-if="net.webrtc.localIps.length"
            >{{ net.webrtc.publicIps.length ? "it also" : "WebRTC 📞" }} leaks your local
            network IP <i>{{ net.webrtc.localIps.join(", ") }}</i></span
          >
        </p>
        <div v-if="vpn">
          <p>
            📊 How likely you are to be on a VPN or proxy:
            <i>{{ vpn.level }}</i>
            {{ vpn.level === "high" ? "🟥" : vpn.level === "medium" ? "🟧" : "🟩" }}
          </p>
          <ul v-if="vpn.reasons.length" class="centered-list">
            <li v-for="(reason, i) in vpn.reasons" :key="'vpn-' + i">
              <i>{{ reason }}</i>
            </li>
          </ul>
        </div>

        <!-- AROUND YOU -->
        <template v-if="geo && geo.latitude != null">
          <h2 class="section-title">🌍 Around you</h2>
          <p v-if="around.forecast">
            The current weather 🌤️ near your location is
            <i>{{ around.forecast.temperature }}°C</i> (feels like
            <i>{{ around.forecast.feelsLike }}°C</i>) with
            <i>{{ weatherDescription }}</i>, <i>{{ around.forecast.humidity }}%</i>
            humidity and wind speed of <i>{{ around.forecast.windspeed }} km/h</i> 💨
          </p>
          <p v-if="around.forecast?.sunset">
            {{ sunSentence }}<span v-if="around.forecast.daylightSeconds"
              >, and you get
              <i>{{ formatDuration(Math.round(around.forecast.daylightSeconds), true) }}</i>
              of daylight today</span
            ><span v-if="around.forecast.isDay && around.forecast.uvIndex >= 3"
              >. The UV index is <i>{{ around.forecast.uvIndex }}</i>, so wear sunscreen
              🧴</span
            >
          </p>
          <p v-if="around.airQuality">
            The air quality is <i>{{ around.airQuality.label }}</i>
            {{ around.airQuality.emoji }} (US AQI <i>{{ around.airQuality.aqi }}</i
            >, PM2.5 <i>{{ around.airQuality.pm25 }} µg/m³</i>)
          </p>
          <p v-if="around.elevation !== null && around.elevation !== undefined">
            You're roughly <i>{{ around.elevation }} m</i> above sea level ⛰️
          </p>
          <p>
            Tonight's moon is a <i>{{ moon.name }}</i> {{ moon.emoji }},
            <i>{{ moon.illumination }}%</i> illuminated
          </p>
          <p v-if="around.iss">
            The International Space Station 🛰️ is <i>{{ around.iss.distanceKm.toLocaleString() }} km</i>
            from you right now, orbiting at <i>{{ around.iss.altitudeKm }} km</i> and
            <i>{{ around.iss.velocityKmh.toLocaleString() }} km/h</i>
          </p>
          <div v-if="around.wikipedia && around.wikipedia.length">
            <p>Notable places near you 📍:</p>
            <ul class="centered-list">
              <li v-for="place in around.wikipedia" :key="place.url">
                <a :href="place.url" target="_blank" rel="noopener"
                  ><i>{{ place.title }}</i></a
                >
                <span class="text-grey-6">({{ place.distanceKm }} km away)</span>
              </li>
            </ul>
          </div>
          <p v-if="around.earthquake">
            The most recent earthquake within 500 km of you was a
            <i>magnitude {{ around.earthquake.magnitude }}</i> 🌋
            <i>{{ relativeTime(around.earthquake.time) }}</i>, near
            <i>{{ around.earthquake.place }}</i>
          </p>
          <p v-if="around.wildlife && around.wildlife.length">
            Animals people have photographed near you 🦉:
            <i>{{ around.wildlife.join(", ") }}</i>
          </p>
        </template>

        <!-- COUNTRY -->
        <template v-if="geo && geo.country_code">
          <h2 class="section-title">{{ geo.flag || "🏳️" }} Your country</h2>
          <p>
            You're in <i>{{ geo.country_name }}</i
            ><span v-if="geo.capital">, whose capital is <i>{{ geo.capital }}</i></span
            ><span v-if="borderNames.length"
              >. It borders <i>{{ borderNames.join(", ") }}</i></span
            ><span v-if="drivesLeft !== null"
              >, and people there drive on the <i>{{ drivesLeft ? "left" : "right" }}</i>
              🚗</span
            >
          </p>
          <p v-if="geo.calling_code || geo.currency || country.currency">
            <span v-if="geo.calling_code"
              >Phone numbers there start with <i>{{ geo.calling_code }}</i> 📞</span
            ><span v-if="country.exchange"
              >{{ geo.calling_code ? ", and" : "" }} 1 US dollar is worth
              <i>{{ country.exchange.rate.toFixed(2) }} {{ country.exchange.currency }}</i>
              💱</span
            >
          </p>
          <p v-if="geo.in_eu">
            You're in the <i>European Union</i> 🇪🇺, so GDPR protects your data
          </p>
          <p v-if="country.holiday">
            The next public holiday there is
            <i>{{ country.holiday.name }}</i
            ><span v-if="country.holiday.localName !== country.holiday.name">
              (<i>{{ country.holiday.localName }}</i>)</span
            >,
            <i>{{
              country.holiday.days === 0
                ? "today"
                : `in ${country.holiday.days} day${country.holiday.days !== 1 ? "s" : ""}`
            }}</i>
            🎉
          </p>
        </template>

        <!-- DEVICE ENUMERATION -->
        <div
          v-if="
            userData.usbDevices !== undefined ||
            userData.bluetoothAvailable !== undefined ||
            userData.midiInputs !== undefined ||
            userData.mediaDevices !== undefined
          "
          class="q-mt-md"
        >
          <h2 class="section-title">🔌 Connected Devices</h2>

          <!-- USB Devices -->
          <template v-if="userData.usbDevices !== undefined">
            <p v-if="userData.usbDevices === null">
              Your browser does not support the <i>WebUSB API</i> 🔌
            </p>
            <p v-else-if="userData.usbDevices.length === 0">
              No previously paired <i>USB devices</i> 🔌 were found (you may need to pair
              a device first via the browser prompt)
            </p>
            <div v-else>
              <p>
                You have <i>{{ userData.usbDevices.length }}</i> paired USB device{{
                  userData.usbDevices.length !== 1 ? "s" : ""
                }}
                🔌:
              </p>
              <ul class="centered-list">
                <li v-for="(dev, i) in userData.usbDevices" :key="'usb-' + i">
                  <i>{{ dev.productName || "Unknown Device" }}</i>
                  <span v-if="dev.manufacturerName">
                    by <i>{{ dev.manufacturerName }}</i></span
                  >
                  <span class="text-grey-6">
                    (VID: {{ dev.vendorId?.toString(16).toUpperCase().padStart(4, "0") }},
                    PID:
                    {{
                      dev.productId?.toString(16).toUpperCase().padStart(4, "0")
                    }})</span
                  >
                </li>
              </ul>
            </div>
          </template>

          <!-- Bluetooth -->
          <p v-if="userData.bluetoothAvailable === false">
            Your browser does not support the <i>Web Bluetooth API</i> 📶
          </p>
          <p v-else-if="userData.bluetoothAvailable === true">
            Your browser supports the <i>Web Bluetooth API</i> 📶 — Bluetooth is available
            on this device
          </p>

          <!-- MIDI Devices -->
          <template v-if="userData.midiInputs !== undefined">
            <p v-if="userData.midiInputs === null">
              Your browser does not support the <i>Web MIDI API</i> 🎹
            </p>
            <p
              v-else-if="
                userData.midiInputs.length === 0 && userData.midiOutputs.length === 0
              "
            >
              No <i>MIDI devices</i> 🎹 are currently connected
            </p>
            <div v-else>
              <p v-if="userData.midiInputs.length > 0">
                You have <i>{{ userData.midiInputs.length }}</i> MIDI input{{
                  userData.midiInputs.length !== 1 ? "s" : ""
                }}
                🎹:
              </p>
              <ul v-if="userData.midiInputs.length > 0" class="centered-list">
                <li v-for="(dev, i) in userData.midiInputs" :key="'midi-in-' + i">
                  <i>{{ dev.name || "Unknown MIDI Input" }}</i>
                  <span v-if="dev.manufacturer">
                    by <i>{{ dev.manufacturer }}</i></span
                  >
                </li>
              </ul>
              <p v-if="userData.midiOutputs && userData.midiOutputs.length > 0">
                You have <i>{{ userData.midiOutputs.length }}</i> MIDI output{{
                  userData.midiOutputs.length !== 1 ? "s" : ""
                }}
                🎵:
              </p>
              <ul
                v-if="userData.midiOutputs && userData.midiOutputs.length > 0"
                class="centered-list"
              >
                <li v-for="(dev, i) in userData.midiOutputs" :key="'midi-out-' + i">
                  <i>{{ dev.name || "Unknown MIDI Output" }}</i>
                  <span v-if="dev.manufacturer">
                    by <i>{{ dev.manufacturer }}</i></span
                  >
                </li>
              </ul>
            </div>
          </template>

          <!-- Media Devices (cameras, microphones, speakers) -->
          <template v-if="userData.mediaDevices !== undefined">
            <p v-if="userData.mediaDevices === null">
              Your browser does not support the <i>MediaDevices API</i> 📷
            </p>
            <p v-else-if="userData.mediaDevices.length === 0">
              No <i>media devices</i> 📷 were enumerated (permission may be required)
            </p>
            <div v-else>
              <p>
                Your browser can see <i>{{ userData.mediaDevices.length }}</i> media
                device{{ userData.mediaDevices.length !== 1 ? "s" : "" }} 📷🎙️🔊:
              </p>
              <ol class="text-center inline-block">
                <li v-for="(dev, i) in userData.mediaDevices" :key="'media-' + i">
                  <i>{{
                    dev.label ||
                    (dev.kind === "videoinput"
                      ? "Camera"
                      : dev.kind === "audioinput"
                      ? "Microphone"
                      : "Speaker")
                  }}</i>
                  <span class="text-grey-6">
                    &nbsp;({{
                      dev.kind === "videoinput"
                        ? "📷 Camera"
                        : dev.kind === "audioinput"
                        ? "🎙️ Microphone"
                        : "🔊 Speaker"
                    }})
                  </span>
                </li>
              </ol>
            </div>
          </template>

          <!-- Gamepads -->
          <template v-if="userData.gamepads !== undefined">
            <p v-if="userData.gamepads === null">
              Your browser does not support the <i>Gamepad API</i> 🎮
            </p>
            <p v-else-if="userData.gamepads.length === 0">
              No <i>gamepads</i> 🎮 are currently connected
            </p>
            <div v-else>
              <p>
                You have <i>{{ userData.gamepads.length }}</i> gamepad{{
                  userData.gamepads.length !== 1 ? "s" : ""
                }}
                🎮 connected:
              </p>
              <ul class="centered-list">
                <li v-for="(gp, i) in userData.gamepads" :key="'gp-' + i">
                  <i>{{ gp.id || "Unknown Gamepad" }}</i>
                  <span class="text-grey-6">
                    — {{ gp.buttons }} buttons, {{ gp.axes }} axes</span
                  >
                </li>
              </ul>
            </div>
          </template>
        </div>

        <!-- NAME GUESS (only runs when the visitor submits a name) -->
        <h2 class="section-title">🔮 Tell me your first name</h2>
        <form class="name-form q-mb-md" @submit.prevent="submitName">
          <q-input
            v-model="nameGuess.name"
            dense
            outlined
            color="secondary"
            label="First name"
            maxlength="40"
            class="name-input"
          />
          <q-btn
            type="submit"
            color="secondary"
            label="Guess"
            :loading="nameGuess.loading"
            :disable="!nameGuess.name.trim()"
            class="q-ml-sm"
          />
        </form>
        <p v-if="nameGuess.result && (nameGuess.result.age || nameGuess.result.countries.length)">
          <span v-if="nameGuess.result.age"
            >People named <i>{{ nameGuess.forName }}</i> are on average
            <i>{{ nameGuess.result.age }}</i> years old 🎂</span
          ><span v-if="nameGuess.result.countries.length"
            >{{ nameGuess.result.age ? ", and the name" : `The name ${nameGuess.forName}` }}
            is most common in
            <i>{{
              nameGuess.result.countries
                .map((c) => `${c.flag} ${c.name} (${c.probability}%)`)
                .join(", ")
            }}</i></span
          >
        </p>
        <p v-else-if="nameGuess.result">
          I couldn't find anything about the name <i>{{ nameGuess.forName }}</i> 🤔
        </p>
      </template>
      <q-spinner-ball v-else color="secondary" size="10em" />
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, reactive, computed, onMounted, onBeforeUnmount } from "vue";
import DeviceDetector from "device-detector-js";
import * as probes from "../utils/probes";
import * as api from "../utils/publicApis";

const VISITS_KEY = "aboutYou.visits";

export default defineComponent({
  name: "You",

  setup() {
    const userData = reactive({});
    const loaded = ref(false);
    const geo = ref(null);
    const device = reactive({});
    const privacy = reactive({});
    const net = reactive({});
    const around = reactive({});
    const country = reactive({});
    const nameGuess = reactive({ name: "", forName: "", loading: false, result: null });
    const behaviour = reactive({
      now: Date.now(),
      elapsed: 0,
      distancePx: 0,
      clicks: 0,
      maxScroll: 0,
      keypresses: 0,
      tabSwitches: 0,
      awayMs: 0,
      idleSeconds: 0,
      lastCopyLength: 0,
      visits: 1,
      lastVisit: null,
    });

    // ---- listener / timer bookkeeping so everything is removed on unmount ----
    const cleanups = [];
    let unmounted = false;
    function listen(target, event, handler, options) {
      if (unmounted) return;
      target.addEventListener(event, handler, options);
      cleanups.push(() => target.removeEventListener(event, handler, options));
    }
    function every(ms, fn) {
      if (unmounted) return; // an async lookup finished after the page was left
      const id = setInterval(fn, ms);
      cleanups.push(() => clearInterval(id));
    }
    // Run an async probe without letting its failure affect anything else.
    // Failures are expected (unsupported APIs, denied clipboard), so only log in dev.
    function run(fn) {
      return Promise.resolve()
        .then(fn)
        .catch((e) => {
          if (process.env.DEV) console.warn("About You probe failed:", e);
        });
    }

    // ---- formatting helpers (used by the template) ----
    function formatDuration(totalSeconds, short = false) {
      const s = Math.max(0, Math.floor(totalSeconds || 0));
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      if (h) return `${h}h ${m}m`;
      if (m) return short ? `${m}m` : `${m}m ${sec}s`;
      return `${sec}s`;
    }
    function formatBytes(bytes) {
      if (!bytes && bytes !== 0) return "";
      const units = ["B", "KB", "MB", "GB", "TB"];
      let i = 0;
      let v = bytes;
      while (v >= 1024 && i < units.length - 1) {
        v /= 1024;
        i++;
      }
      return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
    }
    function relativeTime(timestamp) {
      if (!timestamp) return "";
      const diff = (timestamp - Date.now()) / 1000;
      const units = [
        ["year", 31536000],
        ["month", 2592000],
        ["day", 86400],
        ["hour", 3600],
        ["minute", 60],
        ["second", 1],
      ];
      const [unit, secs] = units.find(([, u]) => Math.abs(diff) >= u) || ["second", 1];
      try {
        return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
          Math.round(diff / secs),
          unit
        );
      } catch (e) {
        return new Date(timestamp).toLocaleString();
      }
    }
    function ordinal(n) {
      const s = ["th", "st", "nd", "rd"];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    }
    // CSS pixels are defined as 1/96 inch
    function formatPhysicalDistance(px) {
      const cm = (px / 96) * 2.54;
      return cm >= 100 ? `${(cm / 100).toFixed(2)} m` : `${cm.toFixed(1)} cm`;
    }

    // ---- computed sentences ----
    const localTimeString = computed(() =>
      new Date(behaviour.now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
    const hourRemark = computed(() => probes.timeOfDayRemark(new Date(behaviour.now).getHours()));
    const moon = probes.getMoonPhase();

    const weatherDescription = computed(
      () => probes.WMO_CODES[around.forecast?.weatherCode] || "unknown conditions"
    );

    const sunSentence = computed(() => {
      const f = around.forecast;
      if (!f?.sunset) return "";
      const now = behaviour.now;
      const until = (t) => formatDuration(Math.round((t - now) / 1000), true);
      if (f.sunrise && now < f.sunrise) return `The sun rises in ${until(f.sunrise)} 🌅`;
      if (now < f.sunset) return `The sun sets at your location in ${until(f.sunset)} 🌇`;
      return `The sun set ${formatDuration(Math.round((now - f.sunset) / 1000), true)} ago 🌙`;
    });

    const borderNames = computed(() =>
      (geo.value?.borders || []).map((cc) => api.countryName(cc)).slice(0, 8)
    );
    const drivesLeft = computed(() => probes.drivesOnLeft(geo.value?.country_code));

    const fingerprintId = computed(() => {
      if (!device.fonts || privacy.audioHash === undefined) return null;
      const parts = [
        userData.canvasFingerprint,
        privacy.audioHash,
        device.fonts.detected.join(","),
        userData.webglVendor,
        userData.webglRenderer,
        userData.screenSize,
        userData.colorDepth,
        userData.pixelRatio,
        userData.timezone,
        (userData.languages || []).join(","),
        userData.cpuCores,
        userData.memory,
        userData.maxTouchPoints,
        navigator.platform,
      ];
      return probes.hashString(parts.join("|"));
    });

    const vpn = computed(() => {
      const g = geo.value;
      if (!g) return null;
      const reasons = [];
      let score = 0;
      const add = (text, weight) => {
        reasons.push(text);
        score += weight;
      };
      if (net.isProxy) add("a proxy database lists your IP address as a proxy / VPN", 2);
      if (probes.looksLikeHostingOrg(g.org)) {
        add(`your IP belongs to ${g.org}, a hosting / VPN company rather than a home ISP`, 2);
      }
      if (net.cf?.warp) add("Cloudflare WARP is switched on", 2);
      if (g.timezone && userData.timezone) {
        const ipOffset = probes.tzOffsetMinutes(g.timezone);
        const clockOffset = probes.tzOffsetMinutes(userData.timezone);
        if (ipOffset !== null && clockOffset !== null && ipOffset !== clockOffset) {
          add(
            `your IP address is in the ${g.timezone} time zone, but your device clock is set to ${userData.timezone}`,
            2
          );
        }
      }
      const httpIps = [g.ip, net.cf?.ip, net.ipv6?.ip].filter(Boolean);
      const leaked = (net.webrtc?.publicIps || []).filter((ip) => !httpIps.includes(ip));
      // only compare like with like (IPv4 vs IPv4)
      if (leaked.some((ip) => !ip.includes(":")) && httpIps.some((ip) => !ip.includes(":"))) {
        add(`WebRTC reveals a different public IP (${leaked.join(", ")}) than your browser`, 2);
      }
      if (net.dns && !net.dns.publicResolver && net.dns.country && g.country_name) {
        const a = net.dns.country.toLowerCase();
        const b = g.country_name.toLowerCase();
        if (!a.startsWith(b) && !b.startsWith(a)) {
          add(
            `your DNS resolver is in ${net.dns.country} while your IP address is in ${g.country_name}`,
            1
          );
        }
      }
      const level = score >= 4 ? "high" : score >= 2 ? "medium" : "low";
      return { level, reasons };
    });

    // ---- live behaviour tracking (kept in memory only) ----
    function startBehaviourTracking() {
      const startedAt = Date.now();
      let distance = 0;
      let lastX = null;
      let lastY = null;
      let lastActivity = Date.now();
      let hiddenAt = null;
      const touch = () => {
        lastActivity = Date.now();
      };

      try {
        const prev = JSON.parse(window.localStorage.getItem(VISITS_KEY) || "null");
        behaviour.visits = (prev?.count || 0) + 1;
        behaviour.lastVisit = prev?.last || null;
        window.localStorage.setItem(
          VISITS_KEY,
          JSON.stringify({ count: behaviour.visits, last: Date.now() })
        );
      } catch (e) {
        // storage unavailable (e.g. blocked cookies)
      }

      listen(window, "pointermove", (e) => {
        if (lastX !== null) distance += Math.hypot(e.clientX - lastX, e.clientY - lastY);
        lastX = e.clientX;
        lastY = e.clientY;
        touch();
      }, { passive: true });
      listen(window, "pointerdown", (e) => {
        behaviour.clicks++;
        lastX = e.clientX;
        lastY = e.clientY;
        touch();
      }, { passive: true });
      listen(window, "pointerup", (e) => {
        if (e.pointerType === "touch") lastX = lastY = null; // don't count finger jumps
      }, { passive: true });
      listen(document.documentElement, "pointerleave", () => {
        lastX = lastY = null;
      });
      listen(window, "keydown", () => {
        behaviour.keypresses++;
        touch();
      });
      listen(window, "scroll", touch, { passive: true });
      listen(document, "copy", () => {
        behaviour.lastCopyLength = (window.getSelection()?.toString() || "").length;
      });
      listen(document, "visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          hiddenAt = Date.now();
          behaviour.tabSwitches++;
        } else if (hiddenAt) {
          behaviour.awayMs += Date.now() - hiddenAt;
          hiddenAt = null;
        }
      });

      const tick = () => {
        const now = Date.now();
        behaviour.now = now;
        behaviour.elapsed = Math.floor((now - startedAt) / 1000);
        behaviour.distancePx = Math.round(distance);
        behaviour.idleSeconds = Math.floor((now - lastActivity) / 1000);
        const doc = document.documentElement;
        const seen = doc.scrollHeight
          ? Math.round(((window.scrollY + window.innerHeight) / doc.scrollHeight) * 100)
          : 100;
        behaviour.maxScroll = Math.max(behaviour.maxScroll, Math.min(100, seen));
      };
      tick();
      every(1000, tick);
    }

    // ---- device orientation / gamepads ----
    function handleOrientation(event) {
      // desktops fire this event once with all-null values
      if (event.alpha === null && event.beta === null && event.gamma === null) return;
      const alpha = Number(event.alpha).toFixed(2);
      const beta = Number(event.beta).toFixed(2);
      const gamma = Number(event.gamma).toFixed(2);
      userData.orientation = { alpha, beta, gamma };
    }

    function handleScreenOrientation() {
      userData.height = window.innerHeight;
      userData.width = window.innerWidth;
      userData.angle = window.screen?.orientation?.angle;
      userData.mode =
        window.screen?.orientation?.type?.indexOf("landscape") > -1
          ? "landscape"
          : "portrait";
    }

    function refreshGamepads() {
      userData.gamepads = Array.from(navigator.getGamepads())
        .filter(Boolean)
        .map((gp) => ({ id: gp.id, buttons: gp.buttons.length, axes: gp.axes.length }));
    }

    async function submitName() {
      const name = nameGuess.name.trim();
      if (!name) return;
      nameGuess.loading = true;
      try {
        nameGuess.result = await api.guessFromName(name, geo.value?.country_code);
        nameGuess.forName = name;
      } finally {
        nameGuess.loading = false;
      }
    }

    onMounted(() => {
      // --- Synchronous / browser API data (always available) ---
      const parsed = new DeviceDetector().parse(window.navigator.userAgent);

      Object.assign(userData, {
        ...parsed,
        connection: window.navigator.connection,
        memory: window.navigator.deviceMemory,
        height: window.innerHeight,
        width: window.innerWidth,
        angle: window.screen?.orientation?.angle,
        mode:
          window.screen?.orientation?.type?.indexOf("landscape") > -1
            ? "landscape"
            : "portrait",
        darkMode: window.matchMedia("(prefers-color-scheme: dark)").matches,
        referrer: window.document.referrer,
        cpuCores: window.navigator.hardwareConcurrency || null,
        language: window.navigator.language || null,
        languages: window.navigator.languages ? Array.from(window.navigator.languages) : [],
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
        pixelRatio: window.devicePixelRatio || null,
        colorDepth: window.screen.colorDepth || null,
        availWidth: window.screen.availWidth || null,
        availHeight: window.screen.availHeight || null,
        screenSize: `${window.screen.width}x${window.screen.height}`,
        isOnline: window.navigator.onLine,
        pointerType: probes.getPointerType(),
        canHover: window.matchMedia("(hover: hover)").matches,
        maxTouchPoints: window.navigator.maxTouchPoints ?? null,
        doNotTrack: window.navigator.doNotTrack ?? null,
        gpc:
          typeof window.navigator.globalPrivacyControl === "boolean"
            ? window.navigator.globalPrivacyControl
            : null,
        cookiesEnabled: window.navigator.cookieEnabled,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        highContrast: window.matchMedia("(prefers-contrast: more)").matches,
        canvasFingerprint: probes.getCanvasFingerprint(),
        pageLoadTime: probes.getPageLoadTime(),
      });
      const webgl = probes.getWebGLInfo();
      userData.webglVendor = webgl.vendor;
      userData.webglRenderer = webgl.renderer;
      device.display = probes.getDisplayCapabilities();
      device.scrollbarWidth = probes.getScrollbarWidth();

      // Show the page immediately — everything below fills in reactively
      loaded.value = true;

      if (!userData.pageLoadTime) {
        listen(window, "load", () => {
          setTimeout(() => {
            userData.pageLoadTime = probes.getPageLoadTime();
          }, 0);
        }, { once: true });
      }

      listen(window, "deviceorientation", handleOrientation, true);
      listen(window, "orientationchange", handleScreenOrientation, false);
      startBehaviourTracking();

      // --- Public APIs: IP lookup first, then everything that needs its result ---
      run(async () => {
        const g = await api.lookupIp();
        if (!g) return;
        geo.value = g;
        const { latitude: lat, longitude: lon, country_code: cc } = g;

        if (lat != null && lon != null) {
          run(async () => { around.forecast = await api.lookupForecast(lat, lon); });
          run(async () => { around.elevation = await api.lookupElevation(lat, lon); });
          run(async () => { around.airQuality = await api.lookupAirQuality(lat, lon); });
          run(async () => { around.locality = await api.lookupLocality(lat, lon); });
          run(async () => { around.wikipedia = await api.lookupNearbyWikipedia(lat, lon); });
          run(async () => { around.earthquake = await api.lookupRecentEarthquake(lat, lon); });
          run(async () => { around.wildlife = await api.lookupWildlife(lat, lon); });

          const updateIss = async () => {
            if (document.visibilityState !== "visible") return;
            const iss = await api.lookupIss(lat, lon);
            if (iss) around.iss = iss;
          };
          run(updateIss);
          every(10000, () => run(updateIss));
        }

        if (cc) {
          run(async () => { country.holiday = await api.lookupNextHoliday(cc); });
          run(async () => {
            const currency = g.currency || (await api.lookupFreeipapi())?.currency;
            country.exchange = await api.lookupExchangeRate(currency);
          });
        }
      });

      run(async () => {
        const f = await api.lookupFreeipapi();
        net.isProxy = f ? f.isProxy : null;
      });
      run(async () => { net.cf = await api.lookupCloudflareTrace(); });
      run(async () => { net.dns = await api.lookupDnsResolver(); });
      run(async () => { net.ipv6 = await api.lookupIpv6(); });
      run(async () => { net.tls = await api.lookupTlsCheck(); });
      run(async () => { net.webrtc = await probes.getWebRTCIps(); });

      // --- Privacy probes ---
      run(async () => {
        device.storage = await probes.getStorageEstimate();
        privacy.incognito = await probes.detectIncognito(device.storage);
      });
      run(async () => { privacy.brave = await probes.detectBrave(); });
      run(async () => { privacy.adBlocker = await probes.detectAdBlocker(); });
      run(async () => { privacy.audioHash = await probes.getAudioFingerprint(); });
      // Read permission states before the clipboard read below can change them
      const permissionsRead = run(async () => {
        privacy.permissions = await probes.getPermissionStates();
      });

      // --- Device probes ---
      run(async () => { device.hints = await probes.getClientHints(); });
      run(async () => { device.keyboard = await probes.getKeyboardLayout(); });
      run(async () => { device.voices = await probes.getSpeechVoices(); });
      run(async () => { device.webgpu = await probes.getWebGPUInfo(); });
      // CPU-heavy probes wait until the first render is on screen
      setTimeout(() => {
        device.fonts = probes.detectFonts() || { detected: [], hints: [], total: 0 };
        setTimeout(() => {
          device.benchmark = probes.runCpuBenchmark();
        }, 300);
      }, 200);

      run(async () => {
        userData.battery = await window.navigator.getBattery();
      });

      run(async () => {
        await permissionsRead;
        userData.clipboard = await navigator.clipboard.readText();
      });

      // WebUSB — enumerate previously granted/paired USB devices
      run(async () => {
        if (!navigator.usb) {
          userData.usbDevices = null;
          return;
        }
        try {
          const devices = await navigator.usb.getDevices();
          userData.usbDevices = devices.map((d) => ({
            productName: d.productName,
            manufacturerName: d.manufacturerName,
            vendorId: d.vendorId,
            productId: d.productId,
          }));
        } catch (e) {
          userData.usbDevices = [];
        }
      });

      // Web Bluetooth — check availability
      run(async () => {
        try {
          userData.bluetoothAvailable = navigator.bluetooth
            ? await navigator.bluetooth.getAvailability()
            : false;
        } catch (e) {
          userData.bluetoothAvailable = false;
        }
      });

      // Web MIDI — enumerate MIDI inputs and outputs
      run(async () => {
        if (!navigator.requestMIDIAccess) {
          userData.midiInputs = null;
          userData.midiOutputs = null;
          return;
        }
        try {
          // Chrome now prompts for any MIDI access, so only enumerate when the
          // visitor has already granted it; never trigger a permission prompt.
          const perm = await navigator.permissions?.query({ name: 'midi' }).catch(() => null);
          if (!perm || perm.state !== 'granted') return; // line stays hidden
          const midiAccess = await navigator.requestMIDIAccess();
          const inputs = [];
          midiAccess.inputs.forEach((input) => {
            inputs.push({ name: input.name, manufacturer: input.manufacturer });
          });
          const outputs = [];
          midiAccess.outputs.forEach((output) => {
            outputs.push({ name: output.name, manufacturer: output.manufacturer });
          });
          userData.midiInputs = inputs;
          userData.midiOutputs = outputs;
        } catch (e) {
          userData.midiInputs = [];
          userData.midiOutputs = [];
        }
      });

      // MediaDevices — enumerate cameras, microphones, speakers
      run(async () => {
        if (!navigator.mediaDevices?.enumerateDevices) {
          userData.mediaDevices = null;
          return;
        }
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          userData.mediaDevices = devices.map((d) => ({
            kind: d.kind,
            label: d.label || null,
          }));
        } catch (e) {
          userData.mediaDevices = [];
        }
      });

      // Gamepad API — enumerate connected gamepads
      try {
        if ("getGamepads" in navigator) {
          refreshGamepads();
          listen(window, "gamepadconnected", refreshGamepads);
          listen(window, "gamepaddisconnected", refreshGamepads);
        } else {
          userData.gamepads = null;
        }
      } catch (e) {
        userData.gamepads = null;
      }
    });

    onBeforeUnmount(() => {
      unmounted = true;
      cleanups.forEach((fn) => fn());
      cleanups.length = 0;
    });

    return {
      userData,
      loaded,
      geo,
      device,
      privacy,
      net,
      around,
      country,
      behaviour,
      nameGuess,
      moon,
      localTimeString,
      hourRemark,
      weatherDescription,
      sunSentence,
      borderNames,
      drivesLeft,
      fingerprintId,
      vpn,
      submitName,
      formatDuration,
      formatBytes,
      relativeTime,
      ordinal,
      formatPhysicalDistance,
    };
  },
});
</script>

<style lang="scss" scoped>
// Secondary notes: a grey that stays readable in both themes
.content .text-grey-6 {
  color: var(--chip-grey) !important;
}
// Lists inside the centred cards: centre the block, keep the text left-aligned.
.centered-list {
  display: table;
  margin: 0 auto 12px;
  padding-left: 1.4em;
  text-align: left;
  max-width: 100%;
  li {
    margin: 2px 0;
  }
  .text-grey-6 {
    margin-left: 0.35em;
    color: var(--chip-grey) !important;
  }
}
.content {
  border: 1px solid;
  border-radius: 10px;
  padding: 15px;
  color: var(--q-warning);
  font-weight: bold;
  font-size: 14px;
  min-height: 450px;
  min-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  i {
    color: var(--q-secondary);
    font-size: 15px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  a {
    color: inherit;
  }
}
.section-title {
  color: var(--q-accent);
  font-weight: bold;
  font-size: 1.25rem;
  line-height: 2rem;
  margin: 24px 0 8px;
}
.name-form {
  display: flex;
  justify-content: center;
  align-items: center;
}
.name-input {
  width: 220px;
}
</style>
