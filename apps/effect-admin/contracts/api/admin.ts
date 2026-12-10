import { HttpApi } from "effect/http-api";
import { GithubApiGroup } from "./github";

// .prefix only applies to groups added before it, so keep it last
export class AdminApi extends HttpApi.make("admin").add(GithubApiGroup).prefix("/api") {}
