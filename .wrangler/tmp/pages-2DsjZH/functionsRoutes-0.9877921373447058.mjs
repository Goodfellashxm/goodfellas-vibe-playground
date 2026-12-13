import { onRequestPost as __api_admin_cms_ts_onRequestPost } from "E:\\AgySpace\\个人开源站点设计搭建\\functions\\api\\admin\\cms.ts"
import { onRequestDelete as __api_admin_media_ts_onRequestDelete } from "E:\\AgySpace\\个人开源站点设计搭建\\functions\\api\\admin\\media.ts"
import { onRequestPost as __api_admin_media_ts_onRequestPost } from "E:\\AgySpace\\个人开源站点设计搭建\\functions\\api\\admin\\media.ts"
import { onRequestGet as __api_admin_stats_ts_onRequestGet } from "E:\\AgySpace\\个人开源站点设计搭建\\functions\\api\\admin\\stats.ts"
import { onRequestGet as __api_cms_content_ts_onRequestGet } from "E:\\AgySpace\\个人开源站点设计搭建\\functions\\api\\cms\\content.ts"
import { onRequestGet as __api_media__id__ts_onRequestGet } from "E:\\AgySpace\\个人开源站点设计搭建\\functions\\api\\media\\[id].ts"
import { onRequestGet as __api_reactions_ts_onRequestGet } from "E:\\AgySpace\\个人开源站点设计搭建\\functions\\api\\reactions.ts"
import { onRequestPost as __api_reactions_ts_onRequestPost } from "E:\\AgySpace\\个人开源站点设计搭建\\functions\\api\\reactions.ts"
import { onRequestPost as __api_visit_ts_onRequestPost } from "E:\\AgySpace\\个人开源站点设计搭建\\functions\\api\\visit.ts"

export const routes = [
    {
      routePath: "/api/admin/cms",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_cms_ts_onRequestPost],
    },
  {
      routePath: "/api/admin/media",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_media_ts_onRequestDelete],
    },
  {
      routePath: "/api/admin/media",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_media_ts_onRequestPost],
    },
  {
      routePath: "/api/admin/stats",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_stats_ts_onRequestGet],
    },
  {
      routePath: "/api/cms/content",
      mountPath: "/api/cms",
      method: "GET",
      middlewares: [],
      modules: [__api_cms_content_ts_onRequestGet],
    },
  {
      routePath: "/api/media/:id",
      mountPath: "/api/media",
      method: "GET",
      middlewares: [],
      modules: [__api_media__id__ts_onRequestGet],
    },
  {
      routePath: "/api/reactions",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_reactions_ts_onRequestGet],
    },
  {
      routePath: "/api/reactions",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_reactions_ts_onRequestPost],
    },
  {
      routePath: "/api/visit",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_visit_ts_onRequestPost],
    },
  ]