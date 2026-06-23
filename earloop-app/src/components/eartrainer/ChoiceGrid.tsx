export interface Choice {
  key: string;
  label: string;
}

export default function ChoiceGrid({
  choices,
  correctKey,
  selectedKey,
  revealed,
  onSelect,
}: {
  choices: Choice[];
  correctKey: string;
  selectedKey: string | null;
  revealed: boolean;
  onSelect: (key: string) => void;
}) {
  return (
    <div className="choice-grid">
      {choices.map((choice) => {
        let cls = 'choice-btn';
        if (revealed && choice.key === correctKey) cls += ' correct';
        else if (revealed && choice.key === selectedKey) cls += ' incorrect';
        return (
          <button key={choice.key} className={cls} disabled={revealed} onClick={() => onSelect(choice.key)}>
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}
