"use client";

import Image from "next/image";
import { useState } from "react";
import Slider from "./Slider";

const samples = [
  { name: "Glitter jeans", photo: "/store/glitter-jeans.jpg", cost: 240, price: 420, fee: 10, sold: false },
  { name: "Leather jacket", photo: "/store/leopard-jacket.jpg", cost: 380, price: 610, fee: 12, sold: false },
  { name: "Suede boots", photo: "/store/suede-boots.jpg", cost: 190, price: 260, fee: 8, sold: false },
];

const profitOf = (piece) => Math.round(piece.price - piece.cost - (piece.price * piece.fee) / 100);
const signed = (value) => (value < 0 ? "−" : "+") + Math.abs(value);

export default function VitrineMini() {
  const [pieces, setPieces] = useState(samples);
  const [selected, setSelected] = useState(0);
  const [message, setMessage] = useState("");

  const piece = pieces[selected];
  const profit = profitOf(piece);
  const loss = profit < 0;
  const sold = pieces.filter((item) => item.sold);
  const parts = [
    { label: "Cost", value: piece.cost, color: "#6d7173" },
    { label: "Fee", value: Math.round((piece.price * piece.fee) / 100), color: "#a4977f" },
    { label: loss ? "Loss" : "Profit", value: Math.abs(profit), color: loss ? "var(--bad)" : "var(--good)" },
  ];

  function change(values) {
    setPieces(pieces.map((item, i) => (i === selected ? { ...item, ...values } : item)));
  }

  function toggleSold() {
    change({ sold: !piece.sold });
    setMessage(piece.sold ? "" : "Added to the total");
  }

  return (
    <div className="vitrine" id="vitrine-mini">
      <div className="closet">
        <Image className="closet-photo" src={piece.photo} alt={piece.name} width={1536} height={2048} sizes="(max-width: 1099px) 1px, 300px" />
        {pieces.map((item, i) => (
          <button key={item.name} type="button" className="piece" aria-pressed={i === selected} onClick={() => { setSelected(i); setMessage(""); }}>
            <Image src={item.photo} alt="" width={1536} height={2048} sizes="(max-width: 1099px) 30vw, 80px" />
            <span>
              {item.name}
              <br />
              <small className={item.sold ? (profitOf(item) < 0 ? "down" : "up") : undefined}>
                {item.sold ? `Sold ${signed(profitOf(item))}` : "In closet"}
              </small>
            </span>
          </button>
        ))}
        <div className="closet-total">
          <span className="muted">{sold.length ? `${sold.length} of ${pieces.length} sold` : "Nothing sold yet"}</span>
          <b>{sold.length ? signed(sold.reduce((sum, item) => sum + profitOf(item), 0)) : 0}</b>
        </div>
      </div>

      <div className="sale">
        <div className="muted">{piece.name}</div>
        <div className="sale-profit">
          <b className={loss ? "down" : undefined}>{signed(profit)}</b>
          <span className="muted">
            {loss ? "Loss" : "Return"} of {Math.abs(Math.round((profit / piece.cost) * 100))}% on what it cost
          </span>
        </div>
        <div className="sale-bar" aria-hidden="true">
          {parts.map((part, i) => (
            <i key={i} style={{ flexGrow: part.value, background: part.color }} />
          ))}
        </div>
        <div className="sale-key">
          {parts.map((part, i) => (
            <span key={i}><i style={{ background: part.color }} />{part.label} {part.value}</span>
          ))}
        </div>
        <Slider id="vitrine-cost" label="Bought for" min={20} max={600} step={5} value={piece.cost} disabled={piece.sold} onChange={(cost) => change({ cost })} />
        <Slider id="vitrine-price" label="Sold for" min={20} max={900} step={5} value={piece.price} disabled={piece.sold} onChange={(price) => change({ price })} />
        <Slider id="vitrine-fee" label="Platform fee" min={0} max={20} value={piece.fee} display={`${piece.fee}%`} disabled={piece.sold} onChange={(fee) => change({ fee })} />
        <div className="sale-actions">
          <button type="button" className="primary" onClick={toggleSold}>{piece.sold ? "Undo sale" : "Mark as sold"}</button>
          <span className="muted" role="status">{message}</span>
        </div>
      </div>
    </div>
  );
}
