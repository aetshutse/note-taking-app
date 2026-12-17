import type { GroupBase, StylesConfig, Theme } from "react-select"

export type SelectOption = {
  label: string
  value: string
}

export function selectTheme(theme: Theme): Theme {
  return {
    ...theme,
    borderRadius: 6,
    colors: {
      ...theme.colors,
      primary: "#222d52",
      primary75: "#38446e",
      primary50: "#d8dce9",
      primary25: "#f4efe8",
      neutral0: "#fdffff",
      neutral10: "#eee5d9",
      neutral20: "#e8e4e0",
      neutral30: "#d5cfc7",
      neutral50: "#6e6c67",
      neutral80: "#18181b",
    },
  }
}

export const selectStyles: StylesConfig<
  SelectOption,
  true,
  GroupBase<SelectOption>
> = {
  control: (base, state) => ({
    ...base,
    minHeight: "38px",
    backgroundColor: "#fdffff",
    borderColor: state.isFocused ? "#222d52" : "#e8e4e0",
    borderRadius: "6px",
    boxShadow: "none",
    outline: state.isFocused ? "2px solid #222d52" : "none",
    outlineOffset: "1px",
    transition: "border-color 140ms ease-out",
    "&:hover": {
      borderColor: state.isFocused ? "#222d52" : "#d5cfc7",
    },
  }),
  valueContainer: base => ({
    ...base,
    padding: "2px 10px",
    gap: "4px",
  }),
  multiValue: base => ({
    ...base,
    margin: 0,
    backgroundColor: "#eee5d9",
    border: "1px solid #e8e4e0",
    borderRadius: "4px",
  }),
  multiValueLabel: base => ({
    ...base,
    color: "#18181b",
    fontFamily:
      '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    fontSize: "0.75rem",
    fontWeight: 500,
    padding: "1px 6px",
  }),
  multiValueRemove: base => ({
    ...base,
    color: "#4a4a50",
    borderRadius: "0 4px 4px 0",
    transition: "background-color 140ms ease-out, color 140ms ease-out",
    "&:hover": {
      backgroundColor: "#e8e4e0",
      color: "#992626",
    },
  }),
  menu: base => ({
    ...base,
    zIndex: 15,
    backgroundColor: "#fdffff",
    border: "1px solid #e8e4e0",
    borderRadius: "8px",
    boxShadow: "0 8px 24px rgba(17, 17, 17, 0.08)",
    overflow: "hidden",
  }),
  option: (base, state) => ({
    ...base,
    fontSize: "0.875rem",
    backgroundColor: state.isSelected
      ? "#222d52"
      : state.isFocused
        ? "#f4efe8"
        : "#fdffff",
    color: state.isSelected ? "#fdffff" : "#18181b",
    cursor: "pointer",
  }),
  placeholder: base => ({
    ...base,
    color: "#6e6c67",
    fontSize: "0.875rem",
  }),
}
