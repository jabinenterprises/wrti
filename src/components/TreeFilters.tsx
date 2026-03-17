import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TreeFiltersProps {
  treeCount: number;
  radius: number;
  onTreeCountChange: (count: number) => void;
  onRadiusChange: (radius: number) => void;
}

const treeCounts = [3, 5, 10, 15];
const radiusOptions = [
  { value: 200, label: "200m" },
  { value: 500, label: "500m" },
  { value: 1000, label: "1km" },
  { value: 2000, label: "2km" },
  { value: 80000, label: "80km" },
];

export const TreeFilters = ({
  treeCount,
  radius,
  onTreeCountChange,
  onRadiusChange,
}: TreeFiltersProps) => {
  return (
    <div className="flex gap-3">
      {/* Tree Count Filter */}
      <div className="flex-1">
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
          Trees
        </label>
        <Select
          value={treeCount.toString()}
          onValueChange={(value) => {
            onTreeCountChange(parseInt(value));
            console.log("tree count: ", parseFloat(value));
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Count" />
          </SelectTrigger>
          <SelectContent>
            {treeCounts.map((count) => (
              <SelectItem key={count} value={count.toString()}>
                {count} trees
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Radius Filter */}
      <div className="flex-1">
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
          Radius
        </label>
        <Select
          value={radius.toString()}
          onValueChange={(value) => {
            onRadiusChange(parseFloat(value));
            console.log("Radius: ", parseFloat(value));
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Distance" />
          </SelectTrigger>
          <SelectContent>
            {radiusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value.toString()}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
