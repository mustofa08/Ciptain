import HalamanUndangan from "@/components/undangan/HalamanUndangan";
import { invitationMetadata } from "@/lib/tamu";

export const generateMetadata = async ({ params }) => invitationMetadata((await params).slug);

export default async function Page({ params }) {
  return <HalamanUndangan slug={(await params).slug} />;
}
