"use client";

import { useEffect } from "react";
import { get, useFieldArray, useForm, useWatch } from "react-hook-form";
import type { CatalogueOption, CatalogueResponse } from "@/contract/catalogue";
import type { Issue, QuoteRequest, Summary } from "@/contract/quote";
import { emptyLine, openingValues, toRequest, type FormValues } from "./formValues";

type Props = {
  catalogue: CatalogueResponse;
  /** From the latest response; null until one arrives. */
  summary: Summary | null;
  /** The latest response's issues; empty when it is valid. */
  issues: Issue[];
  /** The job the latest response answers; null until one arrives. */
  answeredJob: QuoteRequest | null;
  /** Called with the job after every change. */
  onJobChange: (job: QuoteRequest) => void;
  /** Called when "Clear job" is pressed, before the form is reset. */
  onClear: () => void;
};

const box =
  "rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm aria-[invalid=true]:border-red-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-neutral-100";
const button =
  "rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600";
const groupTitle = "mb-1.5 text-sm font-medium";

/** True if any field at or under this point of React Hook Form's state is marked. */
function anyMarked(state: unknown): boolean {
  if (state === true) return true;
  if (state && typeof state === "object") return Object.values(state).some(anyMarked);
  return false;
}

const errorId = (field: string) => `${field}-error`;

function FieldError({ field, message }: { field: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={errorId(field)} className="mt-1 text-sm text-red-700">
      {message}
    </p>
  );
}

/**
 * The job form (SPEC §7). It holds what the designer enters and sends it on;
 * it checks nothing itself. A message from the API shows beside its field only
 * once the designer has used that field.
 */
export function JobForm({ catalogue, summary, issues, answeredJob, onJobChange, onClear }: Props) {
  const {
    register,
    control,
    reset,
    getValues,
    subscribe,
    formState: { touchedFields, dirtyFields },
  } = useForm<FormValues>({ defaultValues: openingValues });
  const { fields, append, remove } = useFieldArray({ control, name: "fabricLines" });

  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: () => onJobChange(toRequest(getValues())),
      }),
    [subscribe, getValues, onJobChange],
  );

  // Re-render on every change, so each field can be compared with the answered job.
  useWatch({ control });
  const job = toRequest(getValues());

  // A field is used once the designer has left it or entered something in it,
  // so a line added by "Add fabric" stays quiet until it is used. The fabric
  // list as a whole is used once any line is, or a line is added or removed.
  const used = (field: string) =>
    anyMarked(get(touchedFields, field)) ||
    (field === "fabricLines"
      ? anyMarked(get(dirtyFields, field))
      : get(job, field) !== null && get(job, field) !== undefined);

  // The latest answer is for the job as it was sent. Once a field's value has
  // changed since, that answer's message for it is out of date and is held back
  // until the next answer arrives.
  const answered = (field: string) =>
    answeredJob !== null &&
    JSON.stringify(get(job, field)) === JSON.stringify(get(answeredJob, field));

  /** The message to show beside a field: used, answered for its current value, and with an issue. */
  const errorFor = (field: string) =>
    used(field) && answered(field)
      ? issues.find((issue) => issue.field === field)?.message
      : undefined;

  /** Accessibility attributes that tie a field to its message. */
  const describedBy = (field: string) =>
    errorFor(field) ? { "aria-invalid": true, "aria-describedby": errorId(field) } : {};

  function radioGroup(
    name: "bookSizeId" | "coverTypeId" | "edgeFinishId",
    title: string,
    options: (CatalogueOption & { swatchSize?: string })[],
  ) {
    return (
      <fieldset aria-describedby={errorFor(name) ? errorId(name) : undefined}>
        <legend className={groupTitle}>{title}</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {options.map((option) => (
            <label key={option.id} className="flex items-center gap-1.5 text-sm">
              <input type="radio" value={option.id} {...register(name)} />
              {option.swatchSize ? `${option.name} (${option.swatchSize})` : option.name}
            </label>
          ))}
        </div>
        <FieldError field={name} message={errorFor(name)} />
      </fieldset>
    );
  }

  return (
    <form noValidate onSubmit={(event) => event.preventDefault()} className="space-y-5">
      <div
        role="group"
        aria-labelledby="fabrics-heading"
        aria-describedby={errorFor("fabricLines") ? errorId("fabricLines") : undefined}
      >
        <div className="mb-1.5 flex items-baseline justify-between">
          <h3 id="fabrics-heading" className="text-sm font-medium">
            Fabrics
          </h3>
          {summary && (
            <p className="text-sm text-neutral-600">
              {`${summary.distinctSwatches} of ${summary.bookCapacity} swatches`}
            </p>
          )}
        </div>
        <div className="mb-1 grid grid-cols-[1fr_6rem_5rem] gap-2 text-xs text-neutral-600">
          <span>Fabric</span>
          <span>Colours</span>
        </div>
        <ul className="space-y-2">
          {fields.map((field, index) => {
            const fabricField = `fabricLines.${index}.fabricId` as const;
            const coloursField = `fabricLines.${index}.colours` as const;
            // Colours can be entered only once the line has a fabric.
            const hasFabric = job.fabricLines?.[index]?.fabricId != null;
            return (
              <li key={field.id}>
                <div className="grid grid-cols-[1fr_6rem_5rem] gap-2">
                  <select
                    aria-label={`Fabric for line ${index + 1}`}
                    className={box}
                    {...describedBy(fabricField)}
                    {...register(fabricField)}
                  >
                    {/* Once a fabric is chosen it can be changed, not set back to none. */}
                    <option value="" disabled>
                      Choose a fabric
                    </option>
                    {catalogue.fabrics.map((fabric) => (
                      <option key={fabric.id} value={fabric.id}>
                        {fabric.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    aria-label={`Colours for line ${index + 1}`}
                    disabled={!hasFabric}
                    className={box}
                    {...describedBy(coloursField)}
                    {...register(coloursField)}
                  />
                  {/* The last line cannot be removed; its column stays, so the boxes keep their width. */}
                  {fields.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove line ${index + 1}`}
                      className={button}
                      onClick={() => remove(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <FieldError field={fabricField} message={errorFor(fabricField)} />
                <FieldError field={coloursField} message={errorFor(coloursField)} />
              </li>
            );
          })}
        </ul>
        <FieldError field="fabricLines" message={errorFor("fabricLines")} />
        <button type="button" className={`${button} mt-2`} onClick={() => append(emptyLine)}>
          Add fabric
        </button>
      </div>

      {radioGroup("bookSizeId", "Book size", catalogue.bookSizes)}
      {radioGroup("coverTypeId", "Cover", catalogue.coverTypes)}
      {radioGroup("edgeFinishId", "Edge finish", catalogue.edgeFinishes)}

      <div className="grid grid-cols-2 items-start gap-3">
        <div className="flex flex-col">
          <label htmlFor="numberOfBooks" className={groupTitle}>
            Number of books
          </label>
          <input
            id="numberOfBooks"
            type="number"
            className={box}
            {...describedBy("numberOfBooks")}
            {...register("numberOfBooks")}
          />
          <FieldError field="numberOfBooks" message={errorFor("numberOfBooks")} />
        </div>
        <div className="flex flex-col">
          <label htmlFor="dateRequired" className={groupTitle}>
            Date required
          </label>
          <input
            id="dateRequired"
            type="date"
            className={box}
            {...describedBy("dateRequired")}
            {...register("dateRequired")}
          />
          <FieldError field="dateRequired" message={errorFor("dateRequired")} />
        </div>
      </div>

      <div className="flex flex-col">
        <label htmlFor="notes" className={groupTitle}>
          Notes
        </label>
        <textarea
          id="notes"
          rows={2}
          placeholder="Anything else the customer asked for"
          className={box}
          {...register("notes")}
        />
      </div>

      <button
        type="button"
        className={button}
        onClick={() => {
          onClear();
          reset(openingValues);
        }}
      >
        Clear job
      </button>
    </form>
  );
}
