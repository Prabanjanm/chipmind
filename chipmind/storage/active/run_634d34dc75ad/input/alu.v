module alu (
    input  wire [7:0] a,
    input  wire [7:0] b,
    input  wire [1:0] op,
    output wire [7:0] result
);

    wire [7:0] b_mod = b ^ {8{op[0]}};
    wire [7:0] add_sub = a + b_mod + op[0];
    wire [7:0] logic_op = op[0] ? (a | b) : (a & b);

    assign result = op[1] ? logic_op : add_sub;

endmodule