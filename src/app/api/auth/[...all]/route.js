import { getAuth } from "@/lib/auth";

const handle = (request) => getAuth().handler(request);
export { handle as GET, handle as POST };
