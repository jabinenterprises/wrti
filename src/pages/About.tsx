// import Navigation from "@/components/Navigation";
// import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Target, Eye } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen">
      {/* <Navigation /> */}

      <main className="">
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="container mx-auto max-w-4xl">
            <div className="prose prose-lg max-w-none">
              <h3 className="text-lg font-semibold">Establishment of WRTI</h3>
              <p className="text-lg leading-relaxed mb-6">
                The object and purpose for which WRTI was established is to
                coordinate and undertake wildlife research and training in the
                country in accordance with Section 51 of the WCMA 2013. Its
                functions are listed in Section 52 of the same Act and include
                all forms of wildlife research and related emerging issues as
                well as enhancing capacity in wildlife conservation  and
                management through training.
              </p>

              <h3 className="text-lg font-semibold">The Arboreal Project</h3>
              <p className="text-lg leading-relaxed mb-12">
                This Arboreal Project was initiated to address the need for
                diversified, inclusive, and sustainable eco-tourism experiences
                within Kenya’s Protected Areas. While wildlife tourism in the
                country has traditionally emphasized large mammals, this project
                seeks to reposition indigenous plant biodiversity as a central
                component of conservation interpretation and visitor engagement.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-20">
              <Card className="text-center">
                <CardContent className="pt-8">
                  <Target className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-3">Mission</h3>
                  <p className="text-muted-foreground">
                    A globally competitive wildlife research and training
                    centre.
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center">
                <CardContent className="pt-8">
                  <Eye className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-3">Vision</h3>
                  <p className="text-muted-foreground">
                    To conduct and coordinate wildlife research and training
                    through innovation, knowledge and technology transfer for
                    sustainable wildlife conservation and management.
                  </p>
                </CardContent>
              </Card>

              {/* <Card className="text-center">
                <CardContent className="pt-8">
                  <Heart className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-3">Passion Driven</h3>
                  <p className="text-muted-foreground">
                    Created by nature lovers, for nature lovers, with care in
                    every detail
                  </p>
                </CardContent>
              </Card> */}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default About;
