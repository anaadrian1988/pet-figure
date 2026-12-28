# Portrait examples and settings

Add artwork under `public/portrait/<theme-id>/`. Each theme in `lib/portraits.ts` takes an optional final object. Royal Court already has four examples. Keep each label specific enough for a screen reader, such as “A ginger cat” or “Two adults and a terrier”.

For a single portrait, supply one original photo and one finished portrait per example. Use a tall 3:4 portrait or a 4:3 picture with `wide: true`. For a tile pack, supply four square images in the order of its first four scenes. The completed wall alone can show six.

Here is an example of the final object for a pack, once the assets exist.

```ts
{
  setting: {
    wide: "/portrait/palace-life/castle.webp",
    tall: "/portrait/palace-life/castle-tall.webp",
  },
  examples: [
    {
      label: "A grey rabbit",
      photo: "/portrait/palace-life/rabbit.webp",
      pictures: [
        "/portrait/palace-life/rabbit-law.webp",
        "/portrait/palace-life/rabbit-banquet.webp",
        "/portrait/palace-life/rabbit-wave.webp",
        "/portrait/palace-life/rabbit-coach.webp",
      ],
    },
  ],
}
```

Add more entries for different subjects. Two or more enable the example switcher. Use the same setting fields for singles, for example a castle wall for Royal Court. Use your own artwork or images licensed for the shop.

The setting is a blank background. Leave the middle clear for the frames, which the site adds along with the taped photo. The wide image also fills the phone view, with a centre crop. Optional tall and square (`thumb`) versions give more control. If no setting is supplied, the original room stays in place. The customer’s finished wall and size preview always use the real room.
