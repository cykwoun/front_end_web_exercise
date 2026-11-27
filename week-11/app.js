const form = document.querySelector('#search-form');
const input = document.querySelector('#pokemon-query');
const status = document.querySelector('#status');
const card = document.querySelector('#pokemon-card');

let currentRequest = null;

const pretty = value => value.replaceAll('-', ' ');

const setStatus = (title, message, retry = false) => {
  card.hidden = true;
  status.innerHTML = '';

  const heading = document.createElement('h2');
  heading.textContent = title;

  const body = document.createElement('p');
  body.textContent = message;

  status.append(heading, body);

  if (retry) {
    const button = document.createElement('button');
    button.textContent = 'Try again';
    button.addEventListener('click', () => search(input.value));
    status.append(button);
  }
};

function render(pokemon) {
  status.innerHTML = '';
  card.hidden = false;

  document.querySelector('#number').textContent =
    `NO. ${String(pokemon.id).padStart(3, '0')}`;

  document.querySelector('#name').textContent = pretty(pokemon.name);

  const image =
    pokemon.sprites.other?.['official-artwork']?.front_default ||
    pokemon.sprites.front_default;

  const sprite = document.querySelector('#sprite');
  sprite.src = image || '';
  sprite.alt = image ? `Artwork of ${pretty(pokemon.name)}` : '';

  document.querySelector('#types').replaceChildren(
    ...pokemon.types.map(({ type }) => {
      const el = document.createElement('span');
      el.className = 'type';
      el.dataset.type = type.name;
      el.textContent = type.name;
      return el;
    })
  );

  document.querySelector('#measurements').textContent =
    `${(pokemon.height / 10).toFixed(1)} m tall  ·  ` +
    `${(pokemon.weight / 10).toFixed(1)} kg`;

  document.querySelector('#abilities').textContent = pokemon.abilities
    .map(({ ability }) => pretty(ability.name))
    .join(' · ');

  document.querySelector('#stats').replaceChildren(
    ...pokemon.stats.map(({ base_stat, stat }) => {
      const el = document.createElement('div');

      const label = document.createElement('div');
      label.className = 'stat-label';

      const name = document.createElement('span');
      name.textContent = pretty(stat.name);

      const value = document.createElement('strong');
      value.textContent = base_stat;

      label.append(name, value);

      const track = document.createElement('div');
      track.className = 'track';

      const fill = document.createElement('div');
      fill.className = 'fill';
      fill.style.width = `${Math.min(100, (base_stat / 255) * 100)}%`;

      track.append(fill);
      el.append(label, track);

      return el;
    })
  );
}

async function search(raw) {
  const query = raw.trim().toLowerCase();

  if (!query) {
    setStatus(
      'Choose a Pokémon',
      'Enter a name or Pokédex number to begin.'
    );
    return;
  }

  if (currentRequest) {
    currentRequest.abort();
  }

  currentRequest = new AbortController();
  card.hidden = true;

  status.innerHTML =
    '<div class="spinner" aria-hidden="true"></div>' +
    '<h2>Looking through the field guide…</h2>' +
    '<p>Fetching a Pokémon profile.</p>';

  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(query)}`,
      { signal: currentRequest.signal }
    );

    if (response.status === 404) {
      setStatus(
        'No Pokémon found',
        `We couldn't find “${raw.trim()}”. Try another name or number.`
      );
      return;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const pokemon = await response.json();

    if (
      !pokemon?.id ||
      !pokemon?.name ||
      !Array.isArray(pokemon.stats)
    ) {
      throw new Error('Unexpected data');
    }

    render(pokemon);
  } catch (error) {
    if (error.name !== 'AbortError') {
      setStatus(
        'Couldn’t load this Pokémon',
        'The Pokédex is having trouble connecting. Please try again.',
        true
      );
    }
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  search(input.value);
});

search('pikachu');