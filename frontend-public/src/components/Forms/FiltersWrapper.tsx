import type { ListingFilterValues } from "../../types/filters";
import InqueryFormPart from "./InqueryFormPart";

type Props = {
  value: ListingFilterValues;
  onChange: React.Dispatch<React.SetStateAction<ListingFilterValues>>;
  priceRange?: number[];
  sizeRange?: number[];
};

export default function FiltersWrapper(props: Props) {
  return (
    <InqueryFormPart
      isFilter={true}
      value={props.value}
      hasDate={false}
      onChange={(patch) => props.onChange((prev) => ({ ...prev, ...patch }))}
      priceRange={props.priceRange}
      sizeRange={props.sizeRange}
    />
  );
}
