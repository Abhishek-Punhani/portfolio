// The keys on the 3D keyboard: a logo, and the work that used it. Logos are from Simple Icons (CC0).
import { siApachekafka, siApachespark, siArgo, siCplusplus, siDocker, siExpress, siFastapi, siGnubash, siGo, siKubernetes, siLanggraph, siMongodb, siNextdotjs, siPostgresql, siPython, siRedis, siRust, siTerraform, siTypescript, siVuedotjs } from "simple-icons";

export type Key = { name: string; path?: string; used?: string };
export const keys: Key[] = [
  { name: "Go", path: siGo.path, used: "onceenv, sshlink, ownmail and redis-go" },
  { name: "TypeScript", path: siTypescript.path, used: "Ghar, MetaBet, Forma and this site" },
  { name: "Python", path: siPython.path, used: "AgentInvest, GeoNLI and Mercy House" },
  { name: "C++", path: siCplusplus.path, used: "git-cpp and shell-cpp" },
  { name: "Rust", path: siRust.path },
  { name: "Bash", path: siGnubash.path, used: "zarf-verifiable-release" },
  { name: "Next.js", path: siNextdotjs.path, used: "MetaBet and this site" },
  { name: "Vue.js", path: siVuedotjs.path, used: "The assessment editor at Learning Equality" },
  { name: "FastAPI", path: siFastapi.path, used: "AgentInvest, GeoNLI and Ghar" },
  { name: "Express.js", path: siExpress.path, used: "Shravya" },
  { name: "PostgreSQL", path: siPostgresql.path },
  { name: "MongoDB", path: siMongodb.path, used: "GeoNLI and Shravya" },
  { name: "Kubernetes", path: siKubernetes.path, used: "AgentInvest, onceenv and KubeStellar" },
  { name: "Docker", path: siDocker.path, used: "ownmail, MetaBet and shell-cpp" },
  { name: "Kafka", path: siApachekafka.path, used: "AgentInvest" },
  { name: "Redis", path: siRedis.path, used: "AgentInvest, and rebuilt from scratch as redis-go" },
  { name: "Terraform", path: siTerraform.path, used: "ownmail" },
  { name: "Argo CD", path: siArgo.path, used: "AgentInvest" },
  { name: "AWS", used: "Defect diagnostics at Amazon" },
  { name: "Spark", path: siApachespark.path, used: "The recommendation pipeline at Amazon" },
  { name: "LangGraph", path: siLanggraph.path },
];
