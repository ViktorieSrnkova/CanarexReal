import { Helmet } from "react-helmet-async";

export type JsonLdValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonLdValue }
  | JsonLdValue[];

type Props = {
  schema: JsonLdValue;
};

export default function JsonLd({ schema }: Props) {
  return (
    <Helmet defer={false}>
      <script type="application/ld+json">
        {JSON.stringify(schema).replace(/</g, "\\u003c")}
      </script>
    </Helmet>
  );
}
