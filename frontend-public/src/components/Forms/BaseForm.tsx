import React, { useEffect, useState, useId, useMemo, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  isValidPhoneNumber,
  parsePhoneNumberFromString,
} from "libphonenumber-js";
import { useT } from "../../i18n";
import "../../styles/forms/baseForm.css";
import Button from "../General/Button";
import { createForm } from "../../api/forms";
import { useLang } from "../../hooks/i18n/useLang";
import InqueryFormPartRHF from "./InqueryFormPartRHF";
import { useAuth } from "../../Auth/authStore";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { buildFullPhone, normalizePhonePrefix } from "../../utils/phone";

type Props =
  | { from: number; what: 1 }
  | { from: number; what: 2; index: number }
  | { from: number; what: 3 };

export default function ContactForm(props: Props): React.ReactElement {
  const t = useT();
  const id = useId();
  const gdprId = `${id}-gdpr`;
  const newsletterId = `${id}-newsletter`;
  const nameId = `${id}-name`;
  const surnameId = `${id}-surname`;
  const emailId = `${id}-email`;
  const phoneId = `${id}-phone`;
  const textId = `${id}-text`;
  const { rich } = useAuth();
  const { lang } = useLang();
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [submitMessage, setSubmitMessage] = useState("");

  const schema = useMemo(
    () =>
      z
        .object({
          name: z
            .string()
            .trim()
            .min(1, t("form.required"))
            .max(100, t("form.max100")),

          surname: z
            .string()
            .trim()
            .min(1, t("form.required"))
            .max(100, t("form.max100")),

          email: z.email(t("form.emailErr")).max(50, t("form.max50")),

          phonePrefix: z
            .string()
            .trim()
            .min(1, t("form.required"))
            .transform(normalizePhonePrefix)
            .pipe(z.string().regex(/^\+[1-9]\d{0,2}$/, t("form.phoneErr"))),
          phone: z.string().min(1, t("form.required")).max(20, t("form.max20")),

          message: z.string().trim().min(1, t("form.required")).max(10000),

          gdpr: z.boolean().refine((val) => val === true, {
            message: t("form.required"),
          }),

          newsletter: z.boolean(),
          website: z.string().optional(),

          priceFrom: z.number().optional(),
          priceTo: z.number().optional(),
          sizeFrom: z.number().optional(),
          sizeTo: z.number().optional(),

          type: z.array(z.number()).optional(),
          bathrooms: z.array(z.number()).optional(),
          bedrooms: z.array(z.number()).optional(),

          arrivalMode: z.enum(["date", "unknown"]).optional(),
          arrival: z.date().nullish(),
        })
        .superRefine((data, ctx) => {
          const fullPhone = buildFullPhone(data.phonePrefix, data.phone);

          if (!isValidPhoneNumber(fullPhone)) {
            ctx.addIssue({
              path: ["phone"],
              code: "custom",
              message: t("form.phoneErr"),
            });
          }

          if (fullPhone.length > 20) {
            ctx.addIssue({
              path: ["phone"],
              code: "custom",
              message: t("form.phoneErr"),
            });
          }

          if (props.what !== 3) {
            return;
          }

          if (!data.arrivalMode) {
            ctx.addIssue({
              path: ["arrivalMode"],
              code: "custom",
              message: t("form.checkErr"),
            });
          }

          if (data.arrivalMode === "date" && !data.arrival) {
            ctx.addIssue({
              path: ["arrival"],
              code: "custom",
              message: t("form.dateErr"),
            });
          }

          if (
            data.priceFrom !== undefined &&
            data.priceTo !== undefined &&
            data.priceFrom > data.priceTo
          ) {
            ctx.addIssue({
              path: ["priceTo"],
              code: "custom",
              message: "Invalid price range",
            });
          }

          if (
            data.sizeFrom !== undefined &&
            data.sizeTo !== undefined &&
            data.sizeFrom > data.sizeTo
          ) {
            ctx.addIssue({
              path: ["sizeTo"],
              code: "custom",
              message: "Invalid size range",
            });
          }
        }),
    [t, props.what],
  );

  type FormValues = z.infer<typeof schema>;

  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      arrival: null,
      phonePrefix: "+420",
      phone: "",
      priceFrom: 80000,
      priceTo: 2000000,
      sizeFrom: 0,
      sizeTo: 5000,
      newsletter: false,
      gdpr: false,
      website: "",
    },
  });

  const onSubmit = async (data: FormValues): Promise<void> => {
    try {
      setSubmitStatus("idle");

      const {
        priceFrom,
        priceTo,
        sizeFrom,
        sizeTo,
        type,
        bedrooms,
        bathrooms,
        arrivalMode,
        arrival,
        ...contactData
      } = data;

      const payload = {
        ...contactData,
        fullPhone: buildFullPhone(data.phonePrefix, data.phone),
        from: props.from,
        what: props.what,

        ...(props.what === 2 ? { index: props.index } : {}),

        ...(props.what === 3
          ? {
              priceFrom,
              priceTo,
              sizeFrom,
              sizeTo,
              type,
              bedrooms,
              bathrooms,
              arrivalMode,
              arrival,
            }
          : {}),
      };
      await createForm(payload);

      setSubmitStatus("success");
      setSubmitMessage(t("form.success"));
      reset();
      toast.success(t("form.success"));
      setTimeout(() => {
        setSubmitStatus("idle");
      }, 4000);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      const code = error.response?.data?.code;

      if (code === "NEWSLETTER_EMAIL_MISMATCH") {
        toast.error(
          `${t("form.newsletterLog")} ${error.response.data.expectedEmail}`,
        );
        return;
      }

      setSubmitStatus("error");
      setSubmitMessage(t("form.error"));
    }
  };
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = methods;

  const previousLang = useRef(lang);
  const { getValues } = methods;

  useEffect(() => {
    if (previousLang.current === lang) return;

    previousLang.current = lang;

    reset(getValues(), {
      keepValues: true,
      keepDirty: true,
      keepTouched: false,
      keepErrors: false,
    });
  }, [lang, reset, getValues]);
  const onInvalid = () => {
    if (props.what !== 3 || window.innerWidth > 780) return;

    setTimeout(() => {
      document.getElementById("arrival-field")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);
  };

  const fillFromProfile = () => {
    if (!rich) return;

    setValue("name", rich.jmeno);
    setValue("surname", rich.prijmeni ?? "");
    setValue("email", rich.email);

    if (rich.telefon) {
      const phone = parsePhoneNumberFromString(rich.telefon);

      if (phone?.isValid()) {
        setValue("phonePrefix", `+${phone.countryCallingCode}`);

        setValue("phone", phone.nationalNumber);
      }
    }
  };
  const showPrefill =
    rich &&
    !methods.watch("name") &&
    !methods.watch("surname") &&
    !methods.watch("email");
  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        className={`${props.what === 1 ? "contact-form" : ""} ${props.what === 3 ? "inquiry-form-wrapper" : ""} ${props.what === 2 ? "det-wrap" : ""}`}
        noValidate
      >
        {props.what === 3 && (
          <div className="init-column">
            <InqueryFormPartRHF />
          </div>
        )}
        <div
          className={props.what === 2 ? "details-form-wrapper" : "base-form"}
        >
          {showPrefill && (
            <div className="profile-prefill">
              <Button
                variant="secondary"
                type="button"
                onClick={fillFromProfile}
              >
                {t("form.fillProfile")}
              </Button>
            </div>
          )}
          <div className={props.what === 3 ? "long" : "grid-2"}>
            <div className="field">
              <label htmlFor={nameId}>{t("form.name")} *</label>
              <input
                autoComplete="given-name"
                id={nameId}
                {...register("name")}
                className={errors.name ? "input error-input" : "input"}
              />
              {errors.name && (
                <span className="error">{errors.name.message}</span>
              )}
            </div>

            <div className="field">
              <label htmlFor={surnameId}>{t("form.surname")} *</label>
              <input
                autoComplete="family-name"
                id={surnameId}
                {...register("surname")}
                className={errors.surname ? "input error-input" : "input"}
              />
              {errors.surname && (
                <span className="error">{errors.surname.message}</span>
              )}
            </div>

            <div className="field">
              <label htmlFor={emailId}>{t("form.email")} *</label>
              <input
                autoComplete="email"
                id={emailId}
                type="email"
                {...register("email")}
                className={errors.email ? "input error-input" : "input"}
              />
              {errors.email && (
                <span className="error">{errors.email.message}</span>
              )}
            </div>

            <div className="field">
              <span>{t("form.phone")} *</span>

              <div id={phoneId} className="phone-row">
                <input
                  type="tel"
                  autoComplete="tel-country-code"
                  {...register("phonePrefix", {
                    onBlur: (e) => {
                      setValue(
                        "phonePrefix",
                        normalizePhonePrefix(e.target.value),
                        { shouldValidate: true },
                      );
                    },
                  })}
                  placeholder="+420"
                  className={
                    errors.phonePrefix
                      ? "prefix number error-input"
                      : "prefix number"
                  }
                />

                <input
                  autoComplete="tel-national"
                  {...register("phone")}
                  placeholder="123 456 789"
                  type="tel"
                  className={
                    errors.phone
                      ? "phoneInput number error-input "
                      : "phoneInput number"
                  }
                />
              </div>
              <div className="phone-errors">
                {errors.phonePrefix && (
                  <span className="error">{errors.phonePrefix.message}</span>
                )}
                {errors.phone && (
                  <span className="error epho">{errors.phone.message}</span>
                )}
              </div>
            </div>
          </div>

          <div
            className={`field full ${props.what === 3 ? "long" : ""} ${props.what === 2 ? "short" : ""}`}
          >
            <label htmlFor={textId}>{t("form.text")} *</label>
            <textarea
              id={textId}
              {...register("message")}
              placeholder={t("form.text_placeholder")}
              className={`input ${errors.message ? " error-input" : ""} ${
                props.what === 3 ? "tall" : ""
              }`}
            />
            {errors.message && (
              <span className="error">{errors.message.message}</span>
            )}
          </div>

          <div className={`gdpr-col ${props.what === 3 ? "long" : ""}`}>
            <label htmlFor={gdprId} className="gdpr">
              <input id={gdprId} type="checkbox" {...register("gdpr")} />
              <span>
                {t("form.gdpr")}{" "}
                <Link to={`/${lang}${t("form.href")}`}>
                  {t("form.gdprLink")}
                </Link>{" "}
                *
              </span>
            </label>
            {errors.gdpr && (
              <span className="error">{errors.gdpr.message}</span>
            )}
          </div>
          <div className={`gdpr-col ${props.what === 3 ? "long" : ""}`}>
            <label htmlFor={newsletterId} className="gdpr">
              <input
                id={newsletterId}
                type="checkbox"
                {...register("newsletter")}
              />
              <span>{t("form.newsletter")}</span>
            </label>
          </div>
          <input
            type="text"
            {...register("website")}
            style={{ display: "none" }}
            tabIndex={-1}
            autoComplete="off"
          />
          <div className={props.what === 3 ? "submit-row long" : "submit-row"}>
            <p className="required-hint">* {t("form.required")}</p>
            {submitStatus !== "idle" && (
              <p
                className={
                  submitStatus === "success"
                    ? "submit-msg success"
                    : "submit-msg error"
                }
              >
                {submitMessage}
              </p>
            )}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <span className="spinner" /> : t("form.submit")}
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
