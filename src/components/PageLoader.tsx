/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { t } from '../i18n/en';

export const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center min-h-[40vh] text-gray-500 font-medium">
    {t('common.loading')}
  </div>
);
