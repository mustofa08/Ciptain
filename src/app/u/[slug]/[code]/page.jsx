import HalamanUndangan from "@/components/undangan/HalamanUndangan";
import { invitationMetadata } from "@/lib/tamu";

export const generateMetadata = async ({ params }) => invitationMetadata((await params).slug);

export default async function Page({ params }) {
  const { slug, code } = await params;
  return <HalamanUndangan slug={slug} code={code} />;
}
