module alu (
    input  wire [7:0] a,
    input  wire [7:0] b,
    input  wire [1:0] op,
    output wire [7:0] result
);

    wire [7:0] b_mod = b ^ {8{op[0]}};
    wire [7:0] sum   = a + b_mod + op[0];
    wire [7:0] logic_val = op[0] ? (a | b) : (a & b);

    assign result = op[1] ? logic_val : sum;

endmodule
