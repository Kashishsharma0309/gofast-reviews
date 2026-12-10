/** Reviews shown as WhatsApp chats; messages type themselves out when seen. */
import { esc, nextFrame, toElement, wait } from '../core/dom.js';
import { onceVisible, prefersReducedMotion } from '../core/motion.js';
import { avatarMarkup } from '../components/avatar.js';
import { tagMarkup } from '../components/reviewCard.js';
import { starsMarkup } from '../components/stars.js';

const TICKS = '<svg class="bubble__ticks" viewBox="0 0 16 11" aria-hidden="true"><path d="M1 6l3 3 6-8M6 9l1 1 7-9"/></svg>';

const chatMarkup = (review) => `
  <article class="chat" aria-label="WhatsApp chat with ${esc(review.name)}">
    <header class="chat__header">
      ${avatarMarkup(review, { size: 'sm' })}
      <div class="chat__who">
        <p class="chat__name">${esc(review.name)}</p>
        <p class="chat__status">${esc(review.company)} · ${esc(review.city)}, ${esc(review.country)}</p>
      </div>
    </header>
    <div class="chat__body" data-chat-body role="log"></div>
    <footer class="chat__footer">
      ${tagMarkup(review.tag)}
      ${starsMarkup(review.rating)}
    </footer>
  </article>`;

const bubbleMarkup = ({ from, text, time }) => `
  <div class="bubble bubble--${from === 'team' ? 'team' : 'client'}">
    ${esc(text)}
    <span class="bubble__meta">${esc(time)}${from === 'team' ? TICKS : ''}</span>
  </div>`;

const typingMarkup = (from) => `
  <div class="bubble bubble--typing bubble--${from === 'team' ? 'team' : 'client'}" aria-hidden="true">
    <span></span><span></span><span></span>
  </div>`;

async function playChat(body, messages, isCancelled) {
  const instant = prefersReducedMotion();
  for (const message of messages) {
    if (isCancelled()) return;
    if (!instant) {
      const typing = toElement(typingMarkup(message.from));
      body.append(typing);
      await nextFrame();
      typing.classList.add('is-shown');
      await wait(500 + Math.min(message.text.length * 16, 900));
      typing.remove();
      if (isCancelled()) return;
    }
    const bubble = toElement(bubbleMarkup(message));
    body.append(bubble);
    await nextFrame();
    bubble.classList.add('is-shown');
    if (!instant) await wait(380);
  }
}

export function createChats(root) {
  let generation = 0;
  let stopWatching = [];

  return {
    update(reviews) {
      generation += 1;
      const current = generation;
      stopWatching.forEach((stop) => stop());

      const withChats = reviews.filter((review) => review.chat?.length);
      if (!withChats.length) {
        root.innerHTML = '<div class="empty"><strong>No chats for this filter</strong><span>Try “All” to see every conversation.</span></div>';
        stopWatching = [];
        return;
      }

      root.innerHTML = withChats.map(chatMarkup).join('');
      stopWatching = [...root.querySelectorAll('.chat')].map((chat, i) =>
        onceVisible(
          chat,
          () => playChat(chat.querySelector('[data-chat-body]'), withChats[i].chat, () => current !== generation),
          { threshold: 0.4 },
        ),
      );
    },
  };
}
