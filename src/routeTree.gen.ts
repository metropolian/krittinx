/* eslint-disable */

// @ts-nocheck

// noinspection JSUnusedGlobalSymbols

import { Route as rootRouteImport } from './routes/__root'
import { Route as IndexRouteImport } from './routes/index'
import { Route as ContactRouteImport } from './routes/contact'
import { Route as ProfileRouteImport } from './routes/profile'
import { Route as StudioRouteImport } from './routes/studio'
import { Route as CollectionIndexRouteImport } from './routes/$collection/index'
import { Route as CollectionSlugRouteImport } from './routes/$collection/$slug'
import { Route as ApiCatalogRouteImport } from './routes/api/catalog'
import { Route as ApiDbStatusRouteImport } from './routes/api/db-status'
import { Route as ApiSettingsRouteImport } from './routes/api/settings'
import { Route as ApiStrapiSplatRouteImport } from './routes/api/strapi/$'
import { Route as ApiWpPostsRouteImport } from './routes/api/wp/posts'

const IndexRoute = IndexRouteImport.update({
  id: '/',
  path: '/',
  getParentRoute: () => rootRouteImport,
} as any)
const ContactRoute = ContactRouteImport.update({
  id: '/contact',
  path: '/contact',
  getParentRoute: () => rootRouteImport,
} as any)
const ProfileRoute = ProfileRouteImport.update({
  id: '/profile',
  path: '/profile',
  getParentRoute: () => rootRouteImport,
} as any)
const StudioRoute = StudioRouteImport.update({
  id: '/studio',
  path: '/studio',
  getParentRoute: () => rootRouteImport,
} as any)
const CollectionIndexRoute = CollectionIndexRouteImport.update({
  id: '/$collection/',
  path: '/$collection/',
  getParentRoute: () => rootRouteImport,
} as any)
const CollectionSlugRoute = CollectionSlugRouteImport.update({
  id: '/$collection/$slug',
  path: '/$collection/$slug',
  getParentRoute: () => rootRouteImport,
} as any)
const ApiCatalogRoute = ApiCatalogRouteImport.update({
  id: '/api/catalog',
  path: '/api/catalog',
  getParentRoute: () => rootRouteImport,
} as any)
const ApiDbStatusRoute = ApiDbStatusRouteImport.update({
  id: '/api/db-status',
  path: '/api/db-status',
  getParentRoute: () => rootRouteImport,
} as any)
const ApiSettingsRoute = ApiSettingsRouteImport.update({
  id: '/api/settings',
  path: '/api/settings',
  getParentRoute: () => rootRouteImport,
} as any)
const ApiStrapiSplatRoute = ApiStrapiSplatRouteImport.update({
  id: '/api/strapi/$',
  path: '/api/strapi/$',
  getParentRoute: () => rootRouteImport,
} as any)
const ApiWpPostsRoute = ApiWpPostsRouteImport.update({
  id: '/api/wp/posts',
  path: '/api/wp/posts',
  getParentRoute: () => rootRouteImport,
} as any)

export interface FileRoutesByFullPath {
  '/': typeof IndexRoute
  '/contact': typeof ContactRoute
  '/profile': typeof ProfileRoute
  '/studio': typeof StudioRoute
  '/$collection/$slug': typeof CollectionSlugRoute
  '/$collection/': typeof CollectionIndexRoute
  '/api/catalog': typeof ApiCatalogRoute
  '/api/db-status': typeof ApiDbStatusRoute
  '/api/settings': typeof ApiSettingsRoute
  '/api/strapi/$': typeof ApiStrapiSplatRoute
  '/api/wp/posts': typeof ApiWpPostsRoute
}
export interface FileRoutesByTo {
  '/': typeof IndexRoute
  '/contact': typeof ContactRoute
  '/profile': typeof ProfileRoute
  '/studio': typeof StudioRoute
  '/$collection/$slug': typeof CollectionSlugRoute
  '/$collection': typeof CollectionIndexRoute
  '/api/catalog': typeof ApiCatalogRoute
  '/api/db-status': typeof ApiDbStatusRoute
  '/api/settings': typeof ApiSettingsRoute
  '/api/strapi/$': typeof ApiStrapiSplatRoute
  '/api/wp/posts': typeof ApiWpPostsRoute
}
export interface FileRoutesById {
  __root__: typeof rootRouteImport
  '/': typeof IndexRoute
  '/contact': typeof ContactRoute
  '/profile': typeof ProfileRoute
  '/studio': typeof StudioRoute
  '/$collection/$slug': typeof CollectionSlugRoute
  '/$collection/': typeof CollectionIndexRoute
  '/api/catalog': typeof ApiCatalogRoute
  '/api/db-status': typeof ApiDbStatusRoute
  '/api/settings': typeof ApiSettingsRoute
  '/api/strapi/$': typeof ApiStrapiSplatRoute
  '/api/wp/posts': typeof ApiWpPostsRoute
}
export interface FileRouteTypes {
  fileRoutesByFullPath: FileRoutesByFullPath
  fullPaths:
    | '/'
    | '/contact'
    | '/profile'
    | '/studio'
    | '/$collection/$slug'
    | '/$collection/'
    | '/api/catalog'
    | '/api/db-status'
    | '/api/settings'
    | '/api/strapi/$'
    | '/api/wp/posts'
  fileRoutesByTo: FileRoutesByTo
  to:
    | '/'
    | '/contact'
    | '/profile'
    | '/studio'
    | '/$collection/$slug'
    | '/$collection'
    | '/api/catalog'
    | '/api/db-status'
    | '/api/settings'
    | '/api/strapi/$'
    | '/api/wp/posts'
  id:
    | '__root__'
    | '/'
    | '/contact'
    | '/profile'
    | '/studio'
    | '/$collection/$slug'
    | '/$collection/'
    | '/api/catalog'
    | '/api/db-status'
    | '/api/settings'
    | '/api/strapi/$'
    | '/api/wp/posts'
  fileRoutesById: FileRoutesById
}
export interface RootRouteChildren {
  IndexRoute: typeof IndexRoute
  ContactRoute: typeof ContactRoute
  ProfileRoute: typeof ProfileRoute
  StudioRoute: typeof StudioRoute
  CollectionSlugRoute: typeof CollectionSlugRoute
  CollectionIndexRoute: typeof CollectionIndexRoute
  ApiCatalogRoute: typeof ApiCatalogRoute
  ApiDbStatusRoute: typeof ApiDbStatusRoute
  ApiSettingsRoute: typeof ApiSettingsRoute
  ApiStrapiSplatRoute: typeof ApiStrapiSplatRoute
  ApiWpPostsRoute: typeof ApiWpPostsRoute
}

declare module '@tanstack/react-router' {
  interface FileRoutesByPath {
    '/': {
      id: '/'
      path: '/'
      fullPath: '/'
      preLoaderRoute: typeof IndexRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/contact': {
      id: '/contact'
      path: '/contact'
      fullPath: '/contact'
      preLoaderRoute: typeof ContactRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/profile': {
      id: '/profile'
      path: '/profile'
      fullPath: '/profile'
      preLoaderRoute: typeof ProfileRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/studio': {
      id: '/studio'
      path: '/studio'
      fullPath: '/studio'
      preLoaderRoute: typeof StudioRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/$collection/$slug': {
      id: '/$collection/$slug'
      path: '/$collection/$slug'
      fullPath: '/$collection/$slug'
      preLoaderRoute: typeof CollectionSlugRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/$collection/': {
      id: '/$collection/'
      path: '/$collection'
      fullPath: '/$collection/'
      preLoaderRoute: typeof CollectionIndexRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/api/catalog': {
      id: '/api/catalog'
      path: '/api/catalog'
      fullPath: '/api/catalog'
      preLoaderRoute: typeof ApiCatalogRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/api/db-status': {
      id: '/api/db-status'
      path: '/api/db-status'
      fullPath: '/api/db-status'
      preLoaderRoute: typeof ApiDbStatusRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/api/settings': {
      id: '/api/settings'
      path: '/api/settings'
      fullPath: '/api/settings'
      preLoaderRoute: typeof ApiSettingsRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/api/strapi/$': {
      id: '/api/strapi/$'
      path: '/api/strapi/$'
      fullPath: '/api/strapi/$'
      preLoaderRoute: typeof ApiStrapiSplatRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/api/wp/posts': {
      id: '/api/wp/posts'
      path: '/api/wp/posts'
      fullPath: '/api/wp/posts'
      preLoaderRoute: typeof ApiWpPostsRouteImport
      parentRoute: typeof rootRouteImport
    }
  }
}

const rootRouteChildren: RootRouteChildren = {
  IndexRoute: IndexRoute,
  ContactRoute: ContactRoute,
  ProfileRoute: ProfileRoute,
  StudioRoute: StudioRoute,
  CollectionSlugRoute: CollectionSlugRoute,
  CollectionIndexRoute: CollectionIndexRoute,
  ApiCatalogRoute: ApiCatalogRoute,
  ApiDbStatusRoute: ApiDbStatusRoute,
  ApiSettingsRoute: ApiSettingsRoute,
  ApiStrapiSplatRoute: ApiStrapiSplatRoute,
  ApiWpPostsRoute: ApiWpPostsRoute,
}
export const routeTree = rootRouteImport
  ._addFileChildren(rootRouteChildren)
  ._addFileTypes<FileRouteTypes>()

import type { getRouter } from './router.jsx'
import type { createStart } from '@tanstack/react-start'
declare module '@tanstack/react-start' {
  interface Register {
    ssr: true
    router: Awaited<ReturnType<typeof getRouter>>
  }
}
