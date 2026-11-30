
const BASE_URL =
  'https://suggestions.dadata.ru/suggestions/api/4_1/rs';

export class DadataService {
  #apiKey;

  constructor({ apiKey }) {
    if (typeof apiKey !== 'string' || !apiKey.trim()) {
      throw new Error('DaData API key is required');
    }

    this.#apiKey = apiKey.trim();
  }

  async #request(endpoint, payload) {
    const response = await fetch(`${BASE_URL}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Token ${this.#apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
      redirect: 'error',
    });

    if (!response.ok) {
      throw new Error(`DaData API error: ${response.status}`);
    }

    return response.json();
  }

  async #suggest(type, query, count = 10) {
    if (typeof query !== 'string' || !query.trim()) {
      throw new Error('Query is required');
    }

    if (!Number.isInteger(count) || count < 1 || count > 20) {
      throw new Error('Invalid suggestions count');
    }

    return this.#request(`suggest/${type}`, {
      query: query.trim(),
      count,
    });
  }

  suggestAddress(query, count = 10) {
    return this.#suggest('address', query, count);
  }

  suggestCompany(query, count = 10) {
    return this.#suggest('party', query, count);
  }

  suggestBank(query, count = 10) {
    return this.#suggest('bank', query, count);
  }

  suggestName(query, count = 10) {
    return this.#suggest('fio', query, count);
  }

  suggestEmail(query, count = 10) {
    return this.#suggest('email', query, count);
  }

  findCompany(inn) {
    if (typeof inn !== 'string' || !/^(\d{10}|\d{12})$/.test(inn)) {
      throw new Error('Invalid INN');
    }

    return this.#request('findById/party', {
      query: inn,
    });
  }

  findBank(bic) {
    if (typeof bic !== 'string' || !/^\d{9}$/.test(bic)) {
      throw new Error('Invalid BIC');
    }

    return this.#request('findById/bank', {
      query: bic,
    });
  }

  async checkConnection() {
    await this.suggestAddress('Москва', 1);
    return true;
  }
}
