import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, ChefHat } from "lucide-react";

interface SubstituteSelectionProps {
  originalIngredient: string;
  originalAmount?: string;
  substitutes: Array<{ name: string; image?: string; }>;
  message?: string;
  onSelect?: (substitute: string, original: string) => void;
}

export function SubstituteSelection({ originalIngredient, originalAmount, substitutes, message, onSelect }: SubstituteSelectionProps) {
  const [selectedSubstitute, setSelectedSubstitute] = useState<string>("");
  
  const handleSubstituteChange = (value: string) => {
    setSelectedSubstitute(value);
    onSelect?.(value, originalIngredient);
  };

  if (substitutes.length === 0) return null;

  return (
    <div className="space-y-2">
      <Select value={selectedSubstitute} onValueChange={handleSubstituteChange}>
        <SelectTrigger className="w-full h-8 text-xs">
          <SelectValue placeholder="Choose a substitute..." />
        </SelectTrigger>
        <SelectContent>
          {substitutes.map((sub, subIndex) => (
            <SelectItem key={subIndex} value={sub.name} className="text-xs">
              <div className="flex items-center gap-2">
                <ChefHat className="w-3 h-3 text-green-600" />
                <span>{sub.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      {selectedSubstitute && (
        <div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-800">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <div className="text-xs">
            <span className="font-medium">Using:</span> {originalAmount ? `${originalAmount} ` : ""}{selectedSubstitute}
            <span className="text-gray-500 ml-2">instead of {originalIngredient}</span>
          </div>
        </div>
      )}
      
      {message && (
        <p className="text-xs text-gray-600 dark:text-gray-400 italic">{message}</p>
      )}
    </div>
  );
}