"use client";
import { useI18n } from "@/components/i18n/LocaleProvider";

import { Button } from "@jasonyangcis/core-ui";
import { cn } from "@/utils/cn";
import styles from "../SigilForge.module.scss";
import type { Hue } from "../SigilForge.constants";

export function WreckageOverlay({
  hueObj,
  discoveries,
  onReboot,
}: {
  hueObj: Hue;
  discoveries: number;
  onReboot: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className={styles.sf__wreckage}>
      <div className={styles["sf__wreckage-glitch"]}>{t.sigil.shattered}</div>
      <div className={styles["sf__wreckage-h"]}>{t.sigil.couldNotHold}</div>
      <p className={styles["sf__wreckage-p"]}>
        {t.sigil.dispersed(hueObj.name.toLowerCase())}
        <br />
        {t.sigil.reconstituteHint}
      </p>
      <div className={cn(styles["sf__wreckage-meta"], styles.tMono)}>
        <span>{t.sigil.event}</span>
        <span>{String(discoveries).padStart(4, "0")} / {t.sigil.logged}</span>
        <span>{t.sigil.band(hueObj.name)}</span>
      </div>
      <Button type="button" size="lg" onClick={onReboot}>
        {t.sigil.reconstitute}
      </Button>
      <div className={cn(styles["sf__wreckage-hint"], styles.tMono)}>
        {t.sigil.keepDragging}
      </div>
    </div>
  );
}
