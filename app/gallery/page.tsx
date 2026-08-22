import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import GalleryGrid from "@/components/GalleryGrid";

export default async function GalleryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let generations: any[] = [];

  if (user) {
    const { data } = await supabase
      .from("generations")
      .select("*")
      .order("created_at", { ascending: false });
    generations = data ?? [];
  }

  return (
    <main className="min-h-screen bg-ink pt-24">
      <Navbar />
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-brass">
          Contact Sheet
        </p>
        <h1 className="mb-10 font-display text-4xl font-light text-paper">
          {user ? "Your Generations" : "Sign in to view your gallery"}
        </h1>

        {user ? (
          <GalleryGrid generations={generations} />
        ) : (
          <p className="text-stone">
            Your generation history is saved to your account. Sign in to see it here.
          </p>
        )}
      </section>
      <Footer />
    </main>
  );
}
