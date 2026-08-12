module miter (
  input  [  3:0] \__pi_a ,
  input  [  3:0] \__pi_b ,
  input  [  1:0] \__pi_op ,
`ifdef DIRECT_CROSS_POINTS
`else
`endif
  output [  3:0] \__po_result__gold ,
  output [  3:0] \__po_result__gate
);
  \gold.alu_test.result gold (
    .\__pi_a (\__pi_a ),
    .\__pi_b (\__pi_b ),
    .\__pi_op (\__pi_op ),
`ifdef DIRECT_CROSS_POINTS
`else
`endif
    .\__po_result (\__po_result__gold )
  );
  \gate.alu_test.result gate (
    .\__pi_a (\__pi_a ),
    .\__pi_b (\__pi_b ),
    .\__pi_op (\__pi_op ),
`ifdef DIRECT_CROSS_POINTS
`else
`endif
    .\__po_result (\__po_result__gate )
  );
`ifdef ASSUME_DEFINED_INPUTS
  miter_def_prop #(4, "assume") \__pi_a__assume (\__pi_a );
  miter_def_prop #(4, "assume") \__pi_b__assume (\__pi_b );
  miter_def_prop #(2, "assume") \__pi_op__assume (\__pi_op );
`endif
`ifndef DIRECT_CROSS_POINTS
`endif
`ifdef CHECK_MATCH_POINTS
`endif
`ifdef CHECK_OUTPUTS
  miter_cmp_prop #(4, "assert") \__po_result__assert (\__po_result__gold , \__po_result__gate );
`endif
`ifdef COVER_DEF_CROSS_POINTS
  `ifdef DIRECT_CROSS_POINTS
  `else
  `endif
`endif
`ifdef COVER_DEF_GOLD_MATCH_POINTS
`endif
`ifdef COVER_DEF_GATE_MATCH_POINTS
`endif
`ifdef COVER_DEF_GOLD_OUTPUTS
  miter_def_prop #(4, "cover") \__po_result__gold_cover (\__po_result__gold );
`endif
`ifdef COVER_DEF_GATE_OUTPUTS
  miter_def_prop #(4, "cover") \__po_result__gate_cover (\__po_result__gate );
`endif
endmodule
module miter_cmp_prop #(parameter WIDTH=1, parameter TYPE="assert") (input [WIDTH-1:0] in_gold, in_gate);
  reg okay;
  integer i;
  always @* begin
    okay = 1;
    for (i = 0; i < WIDTH; i = i+1)
      okay = okay && (in_gold[i] === 1'bx || in_gold[i] === in_gate[i]);
  end
  generate
    if (TYPE == "assert") always @* assert(okay);
    if (TYPE == "assume") always @* assume(okay);
    if (TYPE == "cover")  always @* cover(okay);
  endgenerate
endmodule
module miter_def_prop #(parameter WIDTH=1, parameter TYPE="assert") (input [WIDTH-1:0] in);
  wire okay = ^in !== 1'bx;
  generate
    if (TYPE == "assert") always @* assert(okay);
    if (TYPE == "assume") always @* assume(okay);
    if (TYPE == "cover")  always @* cover(okay);
  endgenerate
endmodule
module \gold.alu_test.result (
  input  [  3:0] \__pi_a ,
  input  [  3:0] \__pi_b ,
  input  [  1:0] \__pi_op ,
  output [  3:0] \__po_result
);
endmodule
module \gate.alu_test.result (
  input  [  3:0] \__pi_a ,
  input  [  3:0] \__pi_b ,
  input  [  1:0] \__pi_op ,
  output [  3:0] \__po_result
);
endmodule
