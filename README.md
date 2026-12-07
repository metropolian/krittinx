# Krittin

Persona site for ดร.กฤติน กุลเพ็ง / IOD Consulting and Training, rebuilt from [krittin.in.th](https://krittin.in.th/).

- Frontend: Bootstrap 5
- Content API: Strapi-shaped REST, plus the WordPress post shape the old site used
- Studio: set a **featured image** and **insert images inside the body** from the same media library

## Two image slots (this is the WordPress model)

| WordPress | Strapi field | Where it shows |
| --- | --- | --- |
| `featured_media` | `featuredImage` (single media) | Cards, book covers, the lead image on a post |
| `<img class="wp-image-…">` inside `content.rendered` | `<img data-media-id>` inside `content` | Only inside the article |

## API

- `GET /api/strapi/articles?populate=featuredImage`
- `GET /api/strapi/articles/hr-5`
- `GET /api/strapi/posts?filters[category][$eq]=books`
- `GET /api/strapi/upload/files`
- `GET /api/wp/posts?categories=articles`

The preview studio saves in this browser. The REST routes serve the imported library in the same document shape, so a Strapi server can replace them.

## Strapi app

`backend/` is a Strapi 5 project with the `post` content-type (`featuredImage` + rich text `content`). From that folder:

```
npm install
npm run develop
```

Point the public site at a running Strapi by serving this frontend against `GET /api/posts?populate=featuredImage` from `backend/`. The preview already speaks that shape at `/api/strapi/posts`.
