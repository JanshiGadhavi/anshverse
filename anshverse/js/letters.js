
const letters = [
  {
    title: "When you miss me",
    icon: "💌",
    subtitle: "For the extra-long-distance days",
    message: `Hey you.

I wish I could just teleport to wherever you are right now. No calls, no waiting, no checking the distance between two cities.

Just me, sitting next to you, probably annoying you.

Until that happens, remember that there's someone thinking about you, rooting for you and choosing you even from miles away.

One day, missing each other won't be part of our routine anymore.

Until then, here's your virtual hug. Make it a tight one.`
  },
  {
    title: "When you can't sleep",
    icon: "🌙",
    subtitle: "A midnight delivery",
    message: `Still awake, sleepyhead?

I hope your mind is being kind to you tonight.

Put your phone down for a bit, get comfortable and breathe. You don't have to figure everything out tonight.

Tomorrow can wait.

And if I were there, I'd probably tell you to stop scrolling and go to sleep while secretly wanting to stay awake talking to you.

Goodnight, idiot.`
  },
  {
    title: "When you have a bad day",
    icon: "☁️",
    subtitle: "A reminder for the difficult days",
    message: `First things first, come here. Virtual hug.

I don't know exactly how today went, but I hope you remember that one bad day doesn't define you.

You don't have to pretend everything is okay with me. You can have a bad day, complain, be quiet or simply exist.

I'm proud of you, even on the days when you don't feel particularly proud of yourself.

Tomorrow is a fresh page.`
  },
  {
    title: "When you're overthinking",
    icon: "🧠",
    subtitle: "Read this before spiralling",
    message: `Hey, brain. Give him a break.

You don't have to solve every possible problem before it even happens.

Not every silence means something is wrong. Not every difficult moment means the whole world is falling apart.

Take a breath. Look at what's actually happening, not every scenario your mind has created.

We're a team. Remember that.

One thing at a time, okay?`
  },
  {
    title: "When you need motivation",
    icon: "🏁",
    subtitle: "Your personal cheerleader",
    message: `Listen up.

I know you have goals, plans and a million things you want to achieve.

So don't give up on yourself just because something is difficult right now.

You are allowed to take breaks. You are allowed to make mistakes. But don't forget what you're capable of.

I'll be cheering for you from my little corner of the world.

Now go do your thing.`
  },
  {
    title: "When you're angry with me",
    icon: "🌶️",
    subtitle: "A tiny peace offering",
    message: `Okay, so we're mad?

First, I would like to formally request that you stop making that imaginary angry face.

Second, I know we won't always agree. We might misunderstand each other or say things badly sometimes.

But I'd rather talk things through than let a bad moment become a bigger distance between us.

Take your time. I'll be here when we're ready to talk.

Also, I still love annoying you.`
  },
  {
    title: "When you want to laugh",
    icon: "🤡",
    subtitle: "Emergency clown department",
    message: `Congratulations.

You have officially opened the most unserious letter in this entire website.

Please remember:
1. You are stuck with me.
2. Your jokes are not always funny.
3. I am usually right. (Debatable.)
4. You still owe me unlimited kisses.
5. You are, unfortunately, my favourite idiot.

If this didn't make you laugh, I demand a refund.MWAHHHH`
  },
  {
    title: "When you need a hug",
    icon: "🧸",
    subtitle: "The closest thing to being there",
    message: `Imagine me walking up to you.

No explanation. No questions.

Just a hug that lasts a little longer than usual.

You don't have to say anything. You don't have to fix anything.

Sometimes you just need someone to hold you for a minute.

Consider this your reminder that you are loved, missed and very much wanted.

One day, no screen between us.`
  },
  {
    title: "When we finally meet",
    icon: "🚉",
    subtitle: "The day we've been waiting for",
    message: `LOOK AT US.

We actually made it here.

No more calculating travel time, staring at calendars or saying "I wish you were here."

I don't know what I'll do first. Hug you? Laugh? Cry? Probably all three.

I hope we take a hundred pictures, make a hundred memories and forget to check our phones.

And when the day ends, I hope we both think the same thing:

Worth every mile.`
  },
  {
    title: "When it's our special day",
    icon: "❤️",
    subtitle: "A little anniversary note",
    message: `Another chapter of us.

Thank you for being part of my life, for the little things, the random conversations, the laughs and all the memories we're still making.

We're not perfect. We're two people learning, growing and figuring things out together.

And I wouldn't trade the story we're writing for some perfectly scripted one.

Here's to more dates, more silly arguments, more adventures and more chapters.

Us. Still.`
  }
];

const envelopeGrid = document.getElementById("envelopeGrid");

function renderLetters() {
  envelopeGrid.innerHTML = letters.map((letter, index) => `
    <div class="envelope-card" onclick="openLetter(${index})">
      <span class="envelope-icon">${letter.icon}</span>
      <h3>Open when ${letter.title.toLowerCase().startsWith("when") ? letter.title.substring(5) : letter.title.toLowerCase()}</h3>
      <p>${letter.subtitle}</p>
    </div>
  `).join("");
}

function openLetter(index) {
  const letter = letters[index];

  document.getElementById("letterTitle").textContent = letter.title;
  document.getElementById("letterContent").textContent = letter.message;
  document.getElementById("letterOverlay").classList.add("show");

  document.body.style.overflow = "hidden";
}

function closeLetter() {
  document.getElementById("letterOverlay").classList.remove("show");
  document.body.style.overflow = "";
}

function closeLetterOutside(event) {
  if (event.target.id === "letterOverlay") {
    closeLetter();
  }
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeLetter();
});

renderLetters();
