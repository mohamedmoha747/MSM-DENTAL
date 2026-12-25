'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

const useSiteSection = (section, fallback = []) => {
  const [items, setItems] = useState(fallback);

  useEffect(() => {
    let active = true;
    axios
      .get(`/api/site-content?section=${section}`)
      .then((response) => {
        if (!active) return;
        if (Array.isArray(response.data) && response.data.length) {
          setItems(response.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [section]);

  return items;
};

export default useSiteSection;
