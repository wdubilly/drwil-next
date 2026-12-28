export type Appeler = (url: string, options: RequestInit) => Promise<Response>;

export class ErreurGithub extends Error {}

const PAR_PAGE = 100;

/** Accès à l'API REST de GitHub pour un dépôt. Une réponse en erreur lève : elle ne vaut jamais « rien trouvé ». */
export class Github {
  readonly #base: string;
  readonly #entetes: Record<string, string>;
  readonly #appeler: Appeler;

  constructor(api: string, depot: string, jeton: string, appeler: Appeler) {
    this.#base = `${api}/repos/${depot}`;
    this.#entetes = { accept: "application/vnd.github+json", authorization: `Bearer ${jeton}` };
    this.#appeler = appeler;
  }

  async #demander(chemin: string, options: RequestInit = {}): Promise<unknown> {
    const reponse = await this.#appeler(`${this.#base}${chemin}`, {
      ...options,
      headers: this.#entetes,
      signal: AbortSignal.timeout(30_000),
    });
    if (!reponse.ok) throw new ErreurGithub(`GitHub répond ${String(reponse.status)} à ${chemin}`);
    return reponse.json();
  }

  async lire<T>(chemin: string): Promise<T> {
    return (await this.#demander(chemin)) as T;
  }

  async lireTout<T>(chemin: string): Promise<T[]> {
    const tout: T[] = [];
    for (let page = 1; ; page++) {
      const lot = await this.lire<T[]>(`${chemin}?per_page=${String(PAR_PAGE)}&page=${String(page)}`);
      tout.push(...lot);
      if (lot.length < PAR_PAGE) return tout;
    }
  }

  async ecrire(chemin: string, corps: object): Promise<void> {
    await this.#demander(chemin, { method: "POST", body: JSON.stringify(corps) });
  }
}
