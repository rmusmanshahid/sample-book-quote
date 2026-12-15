"use client";

import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import type { CatalogueOption, CatalogueResponse } from "@/contract/catalogue";
import type { QuoteRequest, Summary } from "@/contract/quote";
import { emptyLine, openingValues, toRequest, type FormValues } from "./formValues";

type Props = {
  catalogue: CatalogueResponse;
  /** From the latest response; null until one arrives. */
  summary: Summary | null;
  /** Called with the job after every change. */
  onJobChange: (job: QuoteRequest) => void;
};

const box =
  "rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600";
const button =
  "rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600";
const groupTitle = "mb-1.5 text-sm font-medium";

/**
 * The job form (SPEC §7). It holds what the designer enters and sends it on;
 * it checks nothing itself.
 */
export function JobForm({ catalogue, summary, onJobChange }: Props) {
  const { register, control, reset, getValues, subscribe } = useForm<FormValues>({
    defaultValues: openingValues,
  });
  const { fields, append, remove } = useFieldArray({ control, name: "fabricLines" });

  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: () => onJobChange(toRequest(getValues())),
      }),
    [subscribe, getValues, onJobChange],
  );

  function radioGroup(
    name: "bookSizeId" | "coverTypeId" | "edgeFinishId",
    title: string,
    options: (CatalogueOption & { swatchSize?: string })[],
  ) {
    return (
      <fieldset>
        <legend className={groupTitle}>{title}</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {options.map((option) => (
            <label key={option.id} className="flex items-center gap-1.5 text-sm">
              <input type="radio" value={option.id} {...register(name)} />
              {option.swatchSize ? `${option.name} (${option.swatchSize})` : option.name}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <form noValidate onSubmit={(event) => event.preventDefault()} className="space-y-5">
      <div role="group" aria-labelledby="fabrics-heading">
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
          {fields.map((field, index) => (
            <li key={field.id} className="grid grid-cols-[1fr_6rem_5rem] gap-2">
              <select
                aria-label={`Fabric for line ${index + 1}`}
                className={box}
                {...register(`fabricLines.${index}.fabricId`)}
              >
                <option value="">Choose a fabric</option>
                {catalogue.fabrics.map((fabric) => (
                  <option key={fabric.id} value={fabric.id}>
                    {fabric.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                aria-label={`Colours for line ${index + 1}`}
                className={box}
                {...register(`fabricLines.${index}.colours`)}
              />
              <button
                type="button"
                aria-label={`Remove line ${index + 1}`}
                className={button}
                onClick={() => remove(index)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className={`${button} mt-2`} onClick={() => append(emptyLine)}>
          Add fabric
        </button>
      </div>

      {radioGroup("bookSizeId", "Book size", catalogue.bookSizes)}
      {radioGroup("coverTypeId", "Cover", catalogue.coverTypes)}
      {radioGroup("edgeFinishId", "Edge finish", catalogue.edgeFinishes)}

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col">
          <label htmlFor="numberOfBooks" className={groupTitle}>
            Number of books
          </label>
          <input id="numberOfBooks" type="number" className={box} {...register("numberOfBooks")} />
        </div>
        <div className="flex flex-col">
          <label htmlFor="dateRequired" className={groupTitle}>
            Date required
          </label>
          <input id="dateRequired" type="date" className={box} {...register("dateRequired")} />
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

      <button type="button" className={button} onClick={() => reset(openingValues)}>
        Clear job
      </button>
    </form>
  );
}
